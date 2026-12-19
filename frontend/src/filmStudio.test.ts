import { describe, expect, it } from 'vitest'
import {
  buildShotPrompt,
  createMetamorphosisProject,
  inspectContinuity,
  totalSceneDuration,
  totalShotDuration,
  type Shot,
} from './filmStudio'

describe('Film Studio production model', () => {
  it('seeds the Metamorphosis project with a 15-minute scene plan', () => {
    const project = createMetamorphosisProject()
    expect(project.title).toBe('التحوّل')
    expect(project.scenes).toHaveLength(12)
    expect(totalSceneDuration(project)).toBe(900)
    expect(project.scenes.every((scene) => scene.shots.length === 8)).toBe(true)
    expect(project.scenes.every((scene) => scene.shots.every((shot) => shot.durationSec <= 12))).toBe(true)
    expect(totalShotDuration(project)).toBe(900)
    expect(project.characters.map((character) => character.name)).toContain('غريغور سامسا')
  })

  it('builds a shot prompt with project, location and character continuity', () => {
    const project = createMetamorphosisProject()
    const scene = project.scenes[0]
    const shot: Shot = {
      id: 'shot-test',
      title: 'اختبار',
      durationSec: 8,
      shotType: 'لقطة قريبة',
      camera: 'slow push-in',
      action: 'The blanket moves slightly',
      dialogue: '',
      sound: 'quiet fabric movement',
      imagePrompt: 'Cold morning light',
      videoPrompt: 'A restrained cinematic movement',
      characterIds: [project.characters[0].id],
      status: 'draft',
      reviewNotes: '',
    }
    const prompt = buildShotPrompt(project, scene, shot)
    expect(prompt).toContain(project.visualStyle)
    expect(prompt).toContain(project.characters[0].appearance)
    expect(prompt).toContain(project.locations[0].name)
    expect(prompt).toContain('Do not alter established character identity')
    expect(prompt).toContain('8 seconds')
  })

  it('detects shots that exceed the recommended duration and missing character links', () => {
    const project = createMetamorphosisProject()
    const scene = project.scenes[0]
    scene.shots.push({
      id: 'shot-long',
      title: 'لقطة طويلة',
      durationSec: 14,
      shotType: 'لقطة عامة',
      camera: '',
      action: '',
      dialogue: '',
      sound: '',
      imagePrompt: '',
      videoPrompt: '',
      characterIds: ['deleted-character'],
      status: 'draft',
      reviewNotes: '',
    })
    const issues = inspectContinuity(project)
    expect(issues.some((issue) => issue.id === 'shot-long-shot-long')).toBe(true)
    expect(issues.some((issue) => issue.id === 'shot-video-prompt-shot-long')).toBe(true)
  })

  it('counts shot runtime independently from scene runtime', () => {
    const project = createMetamorphosisProject()
    const scene = project.scenes[0]
    // Remove the seeded storyboard shots to isolate the additional shot under test.
    project.scenes.forEach((item) => { item.shots = [] })
    scene.shots.push({
      id: 'shot-a', title: 'أ', durationSec: 8, shotType: 'لقطة قريبة', camera: '',
      action: '', dialogue: '', sound: '', imagePrompt: '', videoPrompt: '', characterIds: [],
      status: 'draft', reviewNotes: '',
    })
    expect(totalShotDuration(project)).toBe(8)
    expect(totalSceneDuration(project)).toBe(900)
  })
})
