import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGREEABLE_TRACKS,
  beginPronunciationInterrupt,
  createInitialMusicState,
  deriveMusicPlaybackStatus,
  endPronunciationInterrupt,
  setMusicTrack,
  setMusicVolume,
  shouldAudioElementPlay,
  stepMusicTrack,
  toggleLoopMode,
  toggleUserPlayback,
} from './musicCoordinator';

test('pronunciation interrupts active music and auto-resumes when finished', () => {
  let state = createInitialMusicState();
  assert.equal(deriveMusicPlaybackStatus(state), 'paused');
  assert.equal(shouldAudioElementPlay(state), false);

  state = toggleUserPlayback(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'playing');
  assert.equal(shouldAudioElementPlay(state), true);

  state = beginPronunciationInterrupt(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused-for-speech');
  assert.equal(shouldAudioElementPlay(state), false);

  state = endPronunciationInterrupt(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'playing');
  assert.equal(shouldAudioElementPlay(state), true);
});

test('music remains paused after pronunciation if user paused manually or never started', () => {
  let state = createInitialMusicState();
  state = beginPronunciationInterrupt(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused');
  state = endPronunciationInterrupt(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused');
  assert.equal(shouldAudioElementPlay(state), false);

  // Start music, pronounce, manually pause mid-speech, finish speech -> stays paused
  state = toggleUserPlayback(state);
  state = beginPronunciationInterrupt(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused-for-speech');
  state = toggleUserPlayback(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused');
  state = endPronunciationInterrupt(state);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused');
  assert.equal(shouldAudioElementPlay(state), false);
});

test('overlapping pronunciation interrupts ref-count safely without early resume', () => {
  let state = toggleUserPlayback(createInitialMusicState());
  state = beginPronunciationInterrupt(state);
  state = beginPronunciationInterrupt(state);
  assert.equal(state.activeSpeechCount, 2);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused-for-speech');

  state = endPronunciationInterrupt(state);
  assert.equal(state.activeSpeechCount, 1);
  assert.equal(deriveMusicPlaybackStatus(state), 'paused-for-speech');

  state = endPronunciationInterrupt(state);
  assert.equal(state.activeSpeechCount, 0);
  assert.equal(deriveMusicPlaybackStatus(state), 'playing');

  // Extra end call never goes below zero
  state = endPronunciationInterrupt(state);
  assert.equal(state.activeSpeechCount, 0);
});

test('track stepping, clamping volume, and loop mode toggling work predictably', () => {
  let state = createInitialMusicState();
  assert.equal(state.trackId, AGREEABLE_TRACKS[0].id);

  state = stepMusicTrack(state, 1);
  assert.equal(state.trackId, AGREEABLE_TRACKS[1].id);

  state = stepMusicTrack(state, -1);
  assert.equal(state.trackId, AGREEABLE_TRACKS[0].id);

  state = stepMusicTrack(state, -1);
  assert.equal(state.trackId, AGREEABLE_TRACKS[AGREEABLE_TRACKS.length - 1].id);

  state = setMusicTrack(state, 'non-existent-id');
  assert.equal(state.trackId, AGREEABLE_TRACKS[0].id);

  state = setMusicVolume(state, 1.4);
  assert.equal(state.volume, 1);
  state = setMusicVolume(state, -0.2);
  assert.equal(state.volume, 0);

  state = toggleLoopMode(state);
  assert.equal(state.loopMode, 'all');
  state = toggleLoopMode(state);
  assert.equal(state.loopMode, 'track');
});
