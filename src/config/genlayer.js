import { studionet } from 'genlayer-js/chains';

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS?.trim() || '';

export const STUDIONET_CHAIN = {
  ...studionet,
  rpcUrls: {
    default: { http: ['https://studio.genlayer.com/api'] },
    public: { http: ['https://studio.genlayer.com/api'] },
  },
};

export const CONTRACT_METHODS = {
  GENERATE_CONTENT: 'generate_content',
  SAVE_LAST_TO_GALLERY: 'save_last_to_gallery',
  GET_LAST_RESULT: 'get_last_result',
  GET_LAST_DEBUG: 'get_last_debug',
  GET_GALLERY: 'get_gallery',
  SET_ENGINE_NAME: 'set_engine_name',
  GET_CONFIG: 'get_config',
};

export const MODES = [
  { value: 'youtube_script', label: 'YouTube Script', hint: 'Hook, beats, timestamps, CTA' },
  { value: 'x_thread', label: 'X Thread', hint: '8-12 sharp posts' },
  { value: 'blog_outline', label: 'Blog Outline', hint: 'Outline plus compact draft' },
  { value: 'landing_copy', label: 'Landing Copy', hint: 'Headline, benefits, objections' },
  { value: 'image_prompt_pack', label: 'Image Prompt Pack', hint: 'Prompt variations for visual generation' },
];

export const EMPTY_RESULT = {
  title: '',
  mode: '',
  language: 'en',
  primary_output: '',
  sections: [],
  variants: [],
  cta: '',
  tags: [],
  fallback: false,
};
