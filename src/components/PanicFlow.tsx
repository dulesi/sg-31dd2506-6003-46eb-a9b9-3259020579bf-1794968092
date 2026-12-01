import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, X, Sparkles, AlertTriangle } from 'lucide-react'

interface PanicFlowProps {
  onClose: () => void
}

type Step = 'trigger' | 'intensity' | 'loading' | 'result' | 'error'

type PanicAdvice = {
  item: string
  action: string
}

const triggers = [
  { id: 'hunger', label: 'Genuine Hunger / Skipped a meal', emoji: '🍽️' },
  { id: 'stress', label: 'Stress / Work anxiety / Tension', emoji: '😰' },
  { id: 'fatigue', label: 'Fatigue / Afternoon energy crash', emoji: '😴' },
  { id: 'boredom', label: 'Boredom / Mindless scrolling', emoji: '📱' },
  { id: 'habit', label: 'Habit / Right after lunch or dinner', emoji: '🔁' }
]

const intensities = [
  { level: 1, label: 'Mild Craving', subtitle: 'I can easily distract myself', color: 'bg-primary/10 border-primary/30 text-primary' },
  { level: 2, label: 'Moderate Craving', subtitle: 'Noticeable urge, need an action step', color: 'bg-accent/10 border-accent/30 text-accent' },
  { level: 3, label: 'Strong Craving', subtitle: 'Hard to resist right now', color: 'bg-orange-500/10 border-orange-500/30 text-orange-600' },
  { level: 4, label: 'EMERGENCY!', subtitle: 'Dying for sugar, about to break!', color: 'bg-destructive/10 border-destructive/30 text-destructive' }
]

const MAX_RETRIES = 3

export default function PanicFlow({ onClose }: PanicFlowProps) {
  const [step, setStep] = useState<Step>('trigger')
  const [selectedTrigger, setSelectedTrigger] = useState<string | null>(null)
  const [selectedIntensity, setSelectedIntensity] = useState<number | null>(null)
  const [advice, setAdvice] = useState<PanicAdvice | null>(null)
  const [excludedItems, setExcludedItems] = useState<string[]>([])
  const [retryCount, setRetryCount] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const fetchIntervention = async (trigger: string, intensity: number, excluded: string[]) => {
    setStep('loading')
    setError(null)
    try {
      const response = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'panic-intervention', trigger, intensity, excludedItems: excluded })
      })

      if (!response.ok) throw new Error('Failed to get intervention')

      const data = await response.json()
      if (data.advice && typeof data.advice === 'object' && data.advice.item) {
        setAdvice(data.advice)
        setStep('result')
      } else {
        throw new Error('Invalid response')
      }
    } catch (err) {
      setError('Unable to connect to AI Coach. Please check your internet connection.')
      setStep('error')
    }
  }

  const handleTriggerSelect = (triggerId: string) => {
    setSelectedTrigger(triggerId)
    setStep('intensity')
  }

  const handleIntensitySelect = async (level: number) => {
    setSelectedIntensity(level)
    if (selectedTrigger) {
      await fetchIntervention(selectedTrigger, level, [])
    }
  }

  const handleDontHaveThis = async () => {
    if (!advice || !selectedTrigger || !selectedIntensity || retryCount >= MAX_RETRIES) return
    const newExcluded = [...excludedItems, advice.item]
    setExcludedItems(newExcluded)
    setRetryCount(retryCount + 1)
    await fetchIntervention(selectedTrigger, selectedIntensity, newExcluded)
  }

  const handleRestart = () => {
    setStep('trigger')
    setSelectedTrigger(null)
    setSelectedIntensity(null)
    setAdvice(null)
    setExcludedItems([])
    setRetryCount(0)
    setError(null)
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="w-full max-w-sm my-8">
        <Card className="p-6 shadow-2xl rounded-2xl space-y-4 relative max-h-[85vh] overflow-y-auto">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full hover:bg-muted/10 text-muted"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {step === 'trigger' && (
            <div className="space-y-4 pr-6">
              <div className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-5 h-5" />
                <h2 className="text-lg font-bold text-foreground">Craving SOS</h2>
              </div>
              <p className="text-sm text-muted">What is triggering this craving right now?</p>
              <div className="space-y-2">
                {triggers.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleTriggerSelect(t.id)}
                    className="w-full p-3 rounded-xl border-2 border-border hover:border-destructive hover:bg-destructive/5 transition-all text-left flex items-center gap-3"
                  >
                    <span className="text-2xl flex-shrink-0">{t.emoji}</span>
                    <span className="font-medium text-foreground text-sm">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'intensity' && (
            <div className="space-y-4 pr-6">
              <h2 className="text-lg font-bold text-foreground">How strong is the impulse?</h2>
              <div className="space-y-2">
                {intensities.map((i) => (
                  <button
                    key={i.level}
                    onClick={() => handleIntensitySelect(i.level)}
                    className={`w-full p-3 rounded-xl border-2 transition-all text-left ${i.color}`}
                  >
                    <div className="font-bold text-sm">{i.label}</div>
                    <div className="text-xs opacity-80">{i.subtitle}</div>
                  </button>
                ))}
              </div>
              <Button onClick={() => setStep('trigger')} variant="outline" className="w-full">
                ← Back
              </Button>
            </div>
          )}

          {step === 'loading' && (
            <div className="py-12 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 text-destructive animate-spin" />
              <p className="text-sm text-muted">Finding your immediate intervention...</p>
            </div>
          )}

          {step === 'error' && (
            <div className="space-y-4 pr-6 text-center">
              <p className="text-sm text-destructive">{error}</p>
              <Button onClick={handleRestart} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                Try Again
              </Button>
            </div>
          )}

          {step === 'result' && advice && (
            <div className="space-y-4 pr-6">
              <div className="flex items-center gap-2 text-primary">
                <Sparkles className="w-5 h-5" />
                <h2 className="text-lg font-bold text-foreground">Your Action Step</h2>
              </div>

              <div className="p-4 rounded-xl bg-primary/10 border-2 border-primary/20 space-y-2">
                <Badge className="bg-primary text-primary-foreground">{advice.item}</Badge>
                <p className="text-sm text-foreground leading-relaxed">{advice.action}</p>
              </div>

              {retryCount < MAX_RETRIES ? (
                <Button
                  onClick={handleDontHaveThis}
                  variant="outline"
                  className="w-full border-2 font-bold"
                >
                  I don&apos;t have this at home
                </Button>
              ) : (
                <p className="text-xs text-muted italic text-center">
                  You&apos;ve used all 3 ingredient swaps for this craving session. Start a new check-in if the urge returns.
                </p>
              )}

              <Button onClick={onClose} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold">
                Done - I&apos;ve Got This
              </Button>
              {retryCount >= MAX_RETRIES && (
                <Button onClick={handleRestart} variant="outline" className="w-full">
                  Start New Panic Check-In
                </Button>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}