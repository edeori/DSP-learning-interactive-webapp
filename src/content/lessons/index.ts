import type { LessonDefinition } from '../../types/dsp'
import { dspTermsLesson } from './dsp-terms'
import { levelsAndGainLesson } from './levels-and-gain'
import { digitalAudioBasicsLesson } from './digital-audio-basics'
import { sineWaveLesson } from './sine-wave'
import { harmonicsLesson } from './harmonics'
import { squareFourierLesson } from './square-fourier'
import { fftIntuitionLesson } from './fft-intuition'
import { timeVsFrequencyLesson } from './time-vs-frequency'
import { diAndDiBoxLesson } from './di-and-di-box'
import { reampAndSourceChoiceLesson } from './reamp-and-source-choice'
import { drumMicPhaseLesson } from './drum-mic-phase'
import { distortionFamiliesLesson } from './distortion-families'
import { waveshapingAndTransferLesson } from './waveshaping-and-transfer'
import { distortionLesson } from './distortion'
import { tubeSaturationDeepDiveLesson } from './tube-saturation-deep-dive'
import { tapeSaturationCharacterLesson } from './tape-saturation-character'
import { diodeClippingDeepDiveLesson } from './diode-clipping-deep-dive'
import { dcBlockerBasicsLesson } from './dc-blocker-basics'
import { hysteresisBasicsLesson } from './hysteresis-basics'
import { consoleSaturationDeepDiveLesson } from './console-saturation-deep-dive'
import { guitarAmpModelingLesson } from './guitar-amp-modeling'
import { ampClassesLesson } from './amp-classes'
import { overdrivePedalModelLesson } from './overdrive-pedal-model'
import { fuzzModelLesson } from './fuzz-model'
import { irCabinetModelLesson } from './ir-cabinet-model'
import { eqBasicsAndAdvancedLesson } from './eq-basics-and-advanced'
import { filtersAndResonanceLesson } from './filters-and-resonance'
import { compressorFamiliesLesson } from './compressor-families'
import { limiterBasicsLesson } from './limiter-basics'
import { clipperBasicsLesson } from './clipper-basics'
import { envelopeFollowerLesson } from './envelope-follower'
import { tapeSaturatorAdvancedLesson } from './tape-saturator-advanced'
import { aliasingLesson } from './aliasing'
import { phaseLesson } from './phase'
import { delayLesson } from './delay'
import { combLesson } from './comb'

export const lessons: LessonDefinition[] = [
  dspTermsLesson,
  levelsAndGainLesson,
  digitalAudioBasicsLesson,
  sineWaveLesson,
  harmonicsLesson,
  squareFourierLesson,
  fftIntuitionLesson,
  timeVsFrequencyLesson,
  diAndDiBoxLesson,
  reampAndSourceChoiceLesson,
  drumMicPhaseLesson,
  distortionFamiliesLesson,
  waveshapingAndTransferLesson,
  distortionLesson,
  tubeSaturationDeepDiveLesson,
  tapeSaturationCharacterLesson,
  diodeClippingDeepDiveLesson,
  dcBlockerBasicsLesson,
  hysteresisBasicsLesson,
  consoleSaturationDeepDiveLesson,
  guitarAmpModelingLesson,
  ampClassesLesson,
  overdrivePedalModelLesson,
  fuzzModelLesson,
  irCabinetModelLesson,
  eqBasicsAndAdvancedLesson,
  filtersAndResonanceLesson,
  compressorFamiliesLesson,
  limiterBasicsLesson,
  clipperBasicsLesson,
  envelopeFollowerLesson,
  tapeSaturatorAdvancedLesson,
  aliasingLesson,
  phaseLesson,
  delayLesson,
  combLesson,
]
