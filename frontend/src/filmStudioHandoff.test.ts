// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'

vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}), text: () => Promise.resolve('') })))

import SimpleForm from '@/components/forms/SimpleForm.vue'
import { appState } from '@/store'

describe('Film Studio handoff into SimpleForm', () => {
  it('shows the imported prompt even when the image sub-mode was open', async () => {
    const wrapper = mount(SimpleForm, { attachTo: document.body })
    await flushPromises()
    // switch to the image sub-mode (second segmented button)
    const segs = wrapper.findAll('button.seg-item')
    expect(segs.length).toBeGreaterThanOrEqual(2)
    await segs[1].trigger('click')
    await nextTick()
    expect(wrapper.find('textarea').exists() && wrapper.html().includes('switch_simple_submode')).toBe(true)

    appState.filmStudioHandoffPrompt = 'PROMPT-FROM-STUDIO'
    appState.filmStudioHandoffTitle = 'التحوّل · لقطة 1'
    await nextTick(); await flushPromises()

    const areas = wrapper.findAll('textarea').map((a) => (a.element as HTMLTextAreaElement).value)
    expect(areas).toContain('PROMPT-FROM-STUDIO')
    expect(wrapper.text()).toContain('التحوّل · لقطة 1')
    expect(appState.filmStudioHandoffPrompt).toBe('')
    wrapper.unmount()
  })
})
