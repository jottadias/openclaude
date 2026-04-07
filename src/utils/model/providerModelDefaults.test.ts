import { afterEach, expect, spyOn, test } from 'bun:test'

import {
  getDefaultHaikuModel,
  getDefaultOpusModel,
  getDefaultSonnetModel,
  getDefaultMainLoopModelSetting,
} from './model.js'
import * as providers from './providers.js'

const originalEnv = {
  ANTHROPIC_DEFAULT_OPUS_MODEL: process.env.ANTHROPIC_DEFAULT_OPUS_MODEL,
  ANTHROPIC_DEFAULT_SONNET_MODEL: process.env.ANTHROPIC_DEFAULT_SONNET_MODEL,
  ANTHROPIC_DEFAULT_HAIKU_MODEL: process.env.ANTHROPIC_DEFAULT_HAIKU_MODEL,
  ANTHROPIC_MODEL: process.env.ANTHROPIC_MODEL,
  GEMINI_MODEL: process.env.GEMINI_MODEL,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  CLAUDE_CODE_USE_GEMINI: process.env.CLAUDE_CODE_USE_GEMINI,
  CLAUDE_CODE_USE_OPENAI: process.env.CLAUDE_CODE_USE_OPENAI,
}

function clearProviderEnv(): void {
  delete process.env.CLAUDE_CODE_USE_GEMINI
  delete process.env.CLAUDE_CODE_USE_OPENAI
}

function clearModelEnv(): void {
  delete process.env.ANTHROPIC_DEFAULT_OPUS_MODEL
  delete process.env.ANTHROPIC_DEFAULT_SONNET_MODEL
  delete process.env.ANTHROPIC_DEFAULT_HAIKU_MODEL
  delete process.env.ANTHROPIC_MODEL
  delete process.env.GEMINI_MODEL
  delete process.env.OPENAI_MODEL
}

afterEach(() => {
  process.env.ANTHROPIC_DEFAULT_OPUS_MODEL = originalEnv.ANTHROPIC_DEFAULT_OPUS_MODEL
  process.env.ANTHROPIC_DEFAULT_SONNET_MODEL = originalEnv.ANTHROPIC_DEFAULT_SONNET_MODEL
  process.env.ANTHROPIC_DEFAULT_HAIKU_MODEL = originalEnv.ANTHROPIC_DEFAULT_HAIKU_MODEL
  process.env.ANTHROPIC_MODEL = originalEnv.ANTHROPIC_MODEL
  process.env.GEMINI_MODEL = originalEnv.GEMINI_MODEL
  process.env.OPENAI_MODEL = originalEnv.OPENAI_MODEL
  process.env.CLAUDE_CODE_USE_GEMINI = originalEnv.CLAUDE_CODE_USE_GEMINI
  process.env.CLAUDE_CODE_USE_OPENAI = originalEnv.CLAUDE_CODE_USE_OPENAI
})

// Gemini Provider Tests

test('Gemini provider loads expected default models (Fallback logic check)', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_GEMINI = '1'
  
  expect(getDefaultOpusModel()).toBe('gemini-2.5-pro')
  expect(getDefaultSonnetModel()).toBe('gemini-2.0-flash')
  expect(getDefaultHaikuModel()).toBe('gemini-2.0-flash-lite')
})

test('Gemini provider does not reference discontinued preview model', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_GEMINI = '1'
  
  expect(getDefaultOpusModel()).not.toContain('gemini-2.5-pro-preview-03-25')
  expect(getDefaultSonnetModel()).not.toContain('gemini-2.5-pro-preview-03-25')
  expect(getDefaultHaikuModel()).not.toContain('gemini-2.5-pro-preview-03-25')
})

test('Gemini provider correctly applies GEMINI_MODEL environment override', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_GEMINI = '1'
  process.env.GEMINI_MODEL = 'gemini-override'
  
  expect(getDefaultOpusModel()).toBe('gemini-override')
  expect(getDefaultSonnetModel()).toBe('gemini-override')
  expect(getDefaultHaikuModel()).toBe('gemini-override')
})

test('Gemini provider main loop setting defaults to sonnet', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_GEMINI = '1'
  
  expect(getDefaultMainLoopModelSetting()).toBe('gemini-2.0-flash')
})

test('Gemini provider main loop setting respects GEMINI_MODEL override', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_GEMINI = '1'
  process.env.GEMINI_MODEL = 'gemini-override'
  
  expect(getDefaultMainLoopModelSetting()).toBe('gemini-override')
})

// OpenAI Provider Tests

test('OpenAI provider loads expected default models (Fallback logic check)', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_OPENAI = '1'
  
  expect(getDefaultOpusModel()).toBe('gpt-4o')
  expect(getDefaultSonnetModel()).toBe('gpt-4o')
  expect(getDefaultHaikuModel()).toBe('gpt-4o-mini')
})

test('OpenAI provider correctly applies OPENAI_MODEL environment override', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_OPENAI = '1'
  process.env.OPENAI_MODEL = 'openai-override'
  
  expect(getDefaultOpusModel()).toBe('openai-override')
  expect(getDefaultSonnetModel()).toBe('openai-override')
  expect(getDefaultHaikuModel()).toBe('openai-override')
})

test('OpenAI provider main loop setting defaults to opus', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_OPENAI = '1'
  
  expect(getDefaultMainLoopModelSetting()).toBe('gpt-4o')
})

test('OpenAI provider main loop setting respects OPENAI_MODEL override', () => {
  clearProviderEnv()
  clearModelEnv()
  process.env.CLAUDE_CODE_USE_OPENAI = '1'
  process.env.OPENAI_MODEL = 'openai-override'
  
  expect(getDefaultMainLoopModelSetting()).toBe('openai-override')
})

// Codex Provider Tests

test('Codex provider loads expected default models (Fallback logic check)', () => {
  clearProviderEnv()
  clearModelEnv()
  const providerSpy = spyOn(providers, 'getAPIProvider').mockReturnValue('codex')
  
  expect(getDefaultOpusModel()).toBe('gpt-5.4')
  expect(getDefaultSonnetModel()).toBe('gpt-5.4')
  expect(getDefaultHaikuModel()).toBe('gpt-5.4-mini')

  providerSpy.mockRestore()
})

test('Codex provider correctly applies OPENAI_MODEL environment override', () => {
  clearProviderEnv()
  clearModelEnv()
  const providerSpy = spyOn(providers, 'getAPIProvider').mockReturnValue('codex')
  process.env.OPENAI_MODEL = 'codex-override'
  
  expect(getDefaultOpusModel()).toBe('codex-override')
  expect(getDefaultSonnetModel()).toBe('codex-override')
  expect(getDefaultHaikuModel()).toBe('codex-override')

  providerSpy.mockRestore()
})

test('Codex provider main loop setting defaults to opus', () => {
  clearProviderEnv()
  clearModelEnv()
  const providerSpy = spyOn(providers, 'getAPIProvider').mockReturnValue('codex')
  
  expect(getDefaultMainLoopModelSetting()).toBe('gpt-5.4')

  providerSpy.mockRestore()
})

test('Codex provider main loop setting respects OPENAI_MODEL override', () => {
  clearProviderEnv()
  clearModelEnv()
  const providerSpy = spyOn(providers, 'getAPIProvider').mockReturnValue('codex')
  process.env.OPENAI_MODEL = 'codex-override'
  
  expect(getDefaultMainLoopModelSetting()).toBe('codex-override')

  providerSpy.mockRestore()
})