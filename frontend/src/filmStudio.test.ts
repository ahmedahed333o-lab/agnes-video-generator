import { describe, expect, it } from 'vitest'
import {
  buildShotPrompt,
  createMetamorphosisProject,
  inspectContinuity,
  normalizeProject,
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

describe('normalizeProject (import and saved-draft safety)', () => {
  it('rejects data that is not a project', () => {
    expect(normalizeProject(null)).toBeNull()
    expect(normalizeProject('text')).toBeNull()
    expect(normalizeProject([])).toBeNull()
    expect(normalizeProject({})).toBeNull()
    expect(normalizeProject({ id: 'p', title: 'x', characters: [], locations: [] })).toBeNull()
    expect(normalizeProject({ id: '', title: 'x', characters: [], locations: [], scenes: [] })).toBeNull()
  })

  it('keeps a complete project unchanged', () => {
    const project = createMetamorphosisProject()
    expect(normalizeProject(JSON.parse(JSON.stringify(project)))).toEqual(project)
  })

  it('fills missing fields so a partial file cannot crash the continuity check', () => {
    const partial = {
      id: 'p1',
      title: 'مشروع ناقص',
      characters: [{ id: 'c1', name: 'شخصية' }],
      locations: [{ id: 'l1', name: 'موقع' }],
      scenes: [{ id: 's1', title: 'مشهد', locationId: 'l1' }],
    }
    const project = normalizeProject(partial)
    expect(project).not.toBeNull()
    expect(project!.scenes[0].shots).toEqual([])
    expect(project!.scenes[0].characterIds).toEqual([])
    expect(project!.scenes[0].durationSec).toBe(60)
    expect(project!.targetDurationSec).toBe(900)
    expect(() => inspectContinuity(project!)).not.toThrow()
  })

  it('coerces invalid values and drops non-object entries', () => {
    const project = normalizeProject({
      id: 'p2', title: 'قيم سيئة', targetDurationSec: 'abc',
      characters: [null, 5, { id: 'c1', name: 'أ' }],
      locations: [{ id: 'l1', name: 'ب' }],
      scenes: [{
        id: 's1', title: 'م', locationId: 'l1', durationSec: '',
        shots: [{ id: 'sh1', durationSec: '7', status: 'hacked', characterIds: ['c1', 3, null] }],
      }],
    })
    expect(project!.characters).toHaveLength(1)
    expect(project!.targetDurationSec).toBe(900)
    expect(project!.scenes[0].durationSec).toBe(60)
    expect(project!.scenes[0].shots[0].durationSec).toBe(7)
    expect(project!.scenes[0].shots[0].status).toBe('draft')
    expect(project!.scenes[0].shots[0].characterIds).toEqual(['c1'])
  })
})

