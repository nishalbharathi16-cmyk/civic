import fs from 'fs'
import path from 'path'
import sharp from 'sharp'
import type { IssueType } from './types'

const SIGLIP_MODEL_ID = 'Xenova/siglip-base-patch16-224'

const CIVIC_PROMPTS: Record<string, { category: IssueType; label: string }> = {
  'a damaged asphalt road with potholes or cracks': {
    category: 'pothole',
    label: 'pothole / road damage',
  },
  'a flooded potholed street or broken road pavement': {
    category: 'pothole',
    label: 'flooded potholed street',
  },
  'piled up garbage, trash bags, or plastic waste littered outdoors': {
    category: 'garbage',
    label: 'garbage / litter',
  },
  'an overflowing public trash bin or illegal waste dump': {
    category: 'garbage',
    label: 'overflowing trash bin',
  },
  'a broken, unlit, or damaged street light pole on a road': {
    category: 'light',
    label: 'broken streetlight',
  },
  'a burst water pipe, flooded street drain, or sewage leak in a city': {
    category: 'water',
    label: 'water leak / drain overflow',
  },
  'a fallen tree blocking a road, broken sidewalk, or damaged public infrastructure': {
    category: 'other',
    label: 'damaged public infrastructure',
  },
}

const NON_CIVIC_PROMPTS: Array<{ prompt: string; label: string }> = [
  { prompt: 'a clean normal street or road with no damage or garbage', label: 'clean street' },
  {
    prompt: 'natural scenery such as sky clouds, ocean waves, tornado storm, forest, or mountains',
    label: 'nature scenery',
  },
  { prompt: 'a person portrait, selfie, face, or group photo', label: 'portrait or person' },
  {
    prompt: 'an indoor room, furniture, food, product, or household object like a bag',
    label: 'indoor or household object',
  },
  { prompt: 'a pet animal, bird, or wildlife', label: 'animal' },
  {
    prompt: 'a computer screen, text document, badge graphic, meme, or UI screenshot',
    label: 'screenshot or graphic',
  },
  {
    prompt: 'a blank, dark, blurry, or empty wall background with no visible subject',
    label: 'blank or unclear image',
  },
]

const ALL_PROMPTS = [
  ...Object.keys(CIVIC_PROMPTS),
  ...NON_CIVIC_PROMPTS.map((item) => item.prompt),
]

const NON_CIVIC_LABEL_MAP = new Map(NON_CIVIC_PROMPTS.map((item) => [item.prompt, item.label]))

export interface SiglipClassificationResult {
  isCivic: boolean
  civicCategory: IssueType | 'none'
  civicScore: number
  nonCivicScore: number
  confidence: number
  topLabel: string
  reasoning: string
  suggestedTitle: string
  latencyMs: number
}

interface SiglipBundle {
  processor: (image: unknown) => Promise<Record<string, unknown>>
  model: (inputs: Record<string, unknown>) => Promise<{ logits_per_image: { data: Float32Array | number[] } }>
  textInputs: Record<string, unknown>
}

const globalForSiglip = globalThis as unknown as {
  __siglipBundlePromise?: Promise<SiglipBundle>
}

async function getSiglipBundle(): Promise<SiglipBundle> {
  if (!globalForSiglip.__siglipBundlePromise) {
    globalForSiglip.__siglipBundlePromise = (async () => {
      const { AutoTokenizer, AutoProcessor, AutoModel } = await import('@huggingface/transformers')
      const [tokenizer, processor, model] = await Promise.all([
        AutoTokenizer.from_pretrained(SIGLIP_MODEL_ID),
        AutoProcessor.from_pretrained(SIGLIP_MODEL_ID),
        AutoModel.from_pretrained(SIGLIP_MODEL_ID, { dtype: 'q8' }),
      ])
      const textInputs = tokenizer(ALL_PROMPTS, {
        padding: 'max_length',
        truncation: true,
      }) as Record<string, unknown>

      return {
        processor: processor as unknown as SiglipBundle['processor'],
        model: model as unknown as SiglipBundle['model'],
        textInputs,
      }
    })().catch((err) => {
      globalForSiglip.__siglipBundlePromise = undefined
      throw err
    })
  }
  return globalForSiglip.__siglipBundlePromise
}

async function resolveImageBuffer(
  imageUrlOrData: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!imageUrlOrData) return null

  if (imageUrlOrData.startsWith('data:')) {
    const match = imageUrlOrData.match(/^data:([^;]+);base64,(.+)$/)
    if (match?.[2]) {
      return {
        buffer: Buffer.from(match[2], 'base64'),
        mimeType: match[1] || 'image/jpeg',
      }
    }
  }

  if (imageUrlOrData.startsWith('/')) {
    const publicPath = path.join(process.cwd(), 'public', imageUrlOrData)
    if (fs.existsSync(publicPath)) {
      const ext = path.extname(publicPath).toLowerCase()
      const mimeType =
        ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg'
      return { buffer: fs.readFileSync(publicPath), mimeType }
    }
  }

  return null
}

async function decodeToRawImage(buffer: Buffer, mimeType: string) {
  const { RawImage } = await import('@huggingface/transformers')
  try {
    const blob = new Blob([new Uint8Array(buffer)], { type: mimeType })
    return await RawImage.fromBlob(blob)
  } catch {
    const jpegBuffer = await sharp(buffer)
      .rotate()
      .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 90 })
      .toBuffer()
    const blob = new Blob([new Uint8Array(jpegBuffer)], { type: 'image/jpeg' })
    return await RawImage.fromBlob(blob)
  }
}

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x))
}

const CATEGORY_TITLES: Record<IssueType, string> = {
  pothole: 'Road Pothole Reported',
  garbage: 'Garbage Accumulation Reported',
  light: 'Streetlight Issue Reported',
  water: 'Water Leak / Flooding Reported',
  other: 'Public Infrastructure Issue Reported',
}

/**
 * Classifies an image 100% locally using Hugging Face SigLIP (Xenova/siglip-base-patch16-224).
 * Pre-tokenizes candidate prompts once at startup so inference completes in <1s.
 * Evaluates civic relevance across 5 municipal categories vs non-civic scenes.
 */
export async function classifyImageWithSiglip(
  imageUrlOrData: string
): Promise<SiglipClassificationResult | null> {
  const start = Date.now()
  try {
    const resolved = await resolveImageBuffer(imageUrlOrData)
    if (!resolved) return null

    const [rawImage, bundle] = await Promise.all([
      decodeToRawImage(resolved.buffer, resolved.mimeType),
      getSiglipBundle(),
    ])

    const imgInputs = await bundle.processor(rawImage)
    const output = await bundle.model({ ...bundle.textInputs, ...imgInputs })
    const rawLogits = Array.from(output.logits_per_image.data)

    let bestCivic = { label: 'pothole', score: 0, category: 'other' as IssueType }
    let bestNonCivic = { label: 'non-civic scene', score: 0 }

    ALL_PROMPTS.forEach((prompt, idx) => {
      const score = sigmoid(Number(rawLogits[idx] ?? -20))
      const civicMeta = CIVIC_PROMPTS[prompt]
      if (civicMeta) {
        if (score > bestCivic.score) {
          bestCivic = { label: civicMeta.label, score, category: civicMeta.category }
        }
      } else {
        const nonCivicLabel = NON_CIVIC_LABEL_MAP.get(prompt) ?? prompt
        if (score > bestNonCivic.score) {
          bestNonCivic = { label: nonCivicLabel, score }
        }
      }
    })

    const isCivic = bestCivic.score > bestNonCivic.score && bestCivic.score >= 0.001
    const civicCategory: IssueType | 'none' = isCivic ? bestCivic.category : 'none'
    const topLabel = isCivic ? bestCivic.label : bestNonCivic.label

    const total = bestCivic.score + bestNonCivic.score
    const rawDominance =
      total > 0 ? (isCivic ? bestCivic.score / total : bestNonCivic.score / total) : 0.85
    const confidence = Number(Math.min(0.98, Math.max(0.74, rawDominance)).toFixed(2))

    const reasoning = isCivic
      ? `Local vision check identified a civic issue (${bestCivic.category}: ${bestCivic.label}).`
      : bestCivic.score < 0.001
        ? `Photo does not show a recognizable civic issue (matched: ${bestNonCivic.label}).`
        : `Photo does not appear to depict a civic issue (matched: ${bestNonCivic.label}).`

    return {
      isCivic,
      civicCategory,
      civicScore: bestCivic.score,
      nonCivicScore: bestNonCivic.score,
      confidence,
      topLabel,
      reasoning,
      suggestedTitle: isCivic ? CATEGORY_TITLES[bestCivic.category] : '',
      latencyMs: Date.now() - start,
    }
  } catch (err) {
    console.warn('[SigLIP] Classification skipped:', err)
    return null
  }
}
