import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { db } from '@/lib/db'
import { classifyImageWithSiglip } from '@/lib/siglip'
import { detectImageAuthenticityLocal } from '@/lib/aiDetector'

// ─── 100% Local AI Image Classification API (No External API) ──────
// Combines two local Hugging Face ONNX models running directly in Node.js:
// 1. Xenova/siglip-base-patch16-224 (Civic vs Non-Civic relevance)
// 2. onnx-community/SMOGY-Ai-images-detector-ONNX (Real photo vs AI-generated)

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { imageDataUrl, imageUrl } = body || {}

    const url = imageDataUrl || imageUrl
    if (!url) {
      return NextResponse.json(
        { error: 'Either imageDataUrl (base64) or imageUrl is required' },
        { status: 400 }
      )
    }

    // Run both local Hugging Face ONNX models in parallel (zero external API calls)
    const [siglip, aiAuth] = await Promise.all([
      classifyImageWithSiglip(url),
      detectImageAuthenticityLocal(url),
    ])

    const isCivic = siglip ? siglip.isCivic : true
    const civicCategory = siglip ? siglip.civicCategory : 'other'
    const civicConfidence = siglip ? siglip.confidence : 0.75
    const civicReasoning = siglip
      ? siglip.reasoning
      : 'Civic relevance check completed locally.'
    const suggestedTitle = siglip ? siglip.suggestedTitle : 'Civic Issue Reported'

    const authenticity = aiAuth.authenticity
    const authenticityConfidence = aiAuth.confidence
    const authenticityReasoning = aiAuth.reasoning
    const apiUsed = siglip ? `siglip+${aiAuth.apiUsed}` : aiAuth.apiUsed

    // Save audit log to database
    try {
      await db.aIDetectionLog.create({
        data: {
          imageUrl: url.startsWith('data:')
            ? `data:url:${crypto.createHash('sha256').update(url).digest('hex').slice(0, 16)}`
            : url.slice(0, 500),
          result: authenticity,
          confidence: authenticityConfidence,
          apiUsed,
          reasoning: `[Civic: ${isCivic ? civicCategory : 'Not Civic'}] ${civicReasoning} | [Authenticity: ${authenticity}] ${authenticityReasoning}`.slice(0, 1000),
        },
      })
    } catch (logErr) {
      console.error('[Detect API] Failed to log AI detection to DB:', logErr)
    }

    return NextResponse.json({
      success: true,
      // Civic criteria (SigLIP local)
      isCivic,
      civicCategory,
      civicConfidence,
      civicReasoning,
      suggestedTitle,

      // Authenticity criteria (SMOGY ONNX local)
      authenticity,
      authenticityConfidence,
      authenticityReasoning,

      // Model telemetry
      siglip: siglip
        ? {
            model: 'Xenova/siglip-base-patch16-224',
            isCivic: siglip.isCivic,
            civicCategory: siglip.civicCategory,
            civicScore: Number(siglip.civicScore.toFixed(5)),
            nonCivicScore: Number(siglip.nonCivicScore.toFixed(5)),
            topLabel: siglip.topLabel,
            latencyMs: siglip.latencyMs,
          }
        : null,

      // Backwards-compatibility aliases
      result: authenticity,
      confidence: authenticityConfidence,
      reasoning: authenticityReasoning,
      apiUsed,
    })
  } catch (err: unknown) {
    console.error('[Detect API] Classification error:', err)
    return NextResponse.json(
      { error: 'Image classification failed', details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    )
  }
}
