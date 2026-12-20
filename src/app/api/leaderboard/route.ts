import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export const runtime = 'nodejs'

export async function GET() {
  try {
    const issues = await db.issue.findMany({
      select: {
        id: true,
        authorName: true,
        authorAvatar: true,
        ward: true,
        status: true,
        aiResult: true,
      },
    })

    const comments = await db.issueComment.findMany({
      select: {
        authorName: true,
      },
    })

    const likes = await db.issueLike.findMany({
      select: {
        issueId: true,
      },
    })

    // Map to track citizen scores
    const citizenMap = new Map<
      string,
      {
        name: string
        avatar: string
        ward: string
        posts: number
        resolved: number
        points: number
      }
    >()

    // Map to track ward scores
    const wardMap = new Map<
      string,
      {
        ward: string
        points: number
        issuesCount: number
        resolvedCount: number
      }
    >()

    // Default seed citizens to ensure rich leaderboard
    const defaultCitizens = [
      { name: 'anitha_velachery', avatar: '🐝', ward: 'Ward-12', basePoints: 420, posts: 4, resolved: 3 },
      { name: 'ravi_chennai', avatar: '🦁', ward: 'Ward-12', basePoints: 340, posts: 3, resolved: 2 },
      { name: 'lakshmi_adyar', avatar: '🌸', ward: 'Ward-08', basePoints: 290, posts: 3, resolved: 2 },
      { name: 'deepika_tnagar', avatar: '🦋', ward: 'Ward-08', basePoints: 230, posts: 2, resolved: 1 },
      { name: 'karthik_mylapore', avatar: '🐬', ward: 'Ward-15', basePoints: 190, posts: 2, resolved: 1 },
      { name: 'farida_guindy', avatar: '🦅', ward: 'Ward-12', basePoints: 150, posts: 1, resolved: 1 },
      { name: 'mohan_tambaram', avatar: '🦉', ward: 'Ward-15', basePoints: 110, posts: 1, resolved: 0 },
    ]

    for (const c of defaultCitizens) {
      citizenMap.set(c.name, {
        name: c.name,
        avatar: c.avatar,
        ward: c.ward,
        posts: c.posts,
        resolved: c.resolved,
        points: c.basePoints,
      })
    }

    // Process actual database issues
    for (const issue of issues) {
      const name = issue.authorName || 'Anonymous'
      const avatar = issue.authorAvatar || '👤'
      const ward = issue.ward || 'Ward-12'

      let pts = 50 // base post
      if (issue.aiResult === 'real') pts += 25 // AI verified bonus
      if (issue.status === 'resolved') pts += 100 // resolution bonus

      const existing = citizenMap.get(name) || {
        name,
        avatar,
        ward,
        posts: 0,
        resolved: 0,
        points: 0,
      }

      existing.posts += 1
      if (issue.status === 'resolved') existing.resolved += 1
      existing.points += pts
      citizenMap.set(name, existing)

      // Ward aggregations
      const wardData = wardMap.get(ward) || {
        ward,
        points: 0,
        issuesCount: 0,
        resolvedCount: 0,
      }
      wardData.issuesCount += 1
      if (issue.status === 'resolved') wardData.resolvedCount += 1
      wardData.points += pts + 50
      wardMap.set(ward, wardData)
    }

    // Add comment points
    for (const comment of comments) {
      const name = comment.authorName || 'Anonymous'
      if (citizenMap.has(name)) {
        const c = citizenMap.get(name)!
        c.points += 15
      }
    }

    // Convert map to sorted arrays
    const sortedCitizens = Array.from(citizenMap.values())
      .sort((a, b) => b.points - a.points)
      .map((c, index) => {
        let badge = 'Active Contributor'
        if (index === 0) badge = '🥇 Civic Champion'
        else if (index === 1) badge = '🥈 Ward Guardian'
        else if (index === 2) badge = '🥉 Top Reporter'
        else if (index < 5) badge = '⭐ Star Reporter'

        return {
          rank: index + 1,
          ...c,
          badge,
        }
      })

    // Ensure default wards exist
    const defaultWards = ['Ward-12', 'Ward-08', 'Ward-15']
    for (const w of defaultWards) {
      if (!wardMap.has(w)) {
        wardMap.set(w, { ward: w, points: 650, issuesCount: 8, resolvedCount: 5 })
      }
    }

    const sortedWards = Array.from(wardMap.values())
      .sort((a, b) => b.points - a.points)
      .map((w, index) => ({
        rank: index + 1,
        ...w,
      }))

    return NextResponse.json({
      success: true,
      topCitizens: sortedCitizens,
      topWards: sortedWards,
      updatedAt: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Leaderboard API error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch leaderboard data' },
      { status: 500 }
    )
  }
}
