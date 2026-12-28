import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { generateDraft, selectIsGenerating, selectAiError } from '../state/aiSlice';

export const useDraft = () => {
  const dispatch = useDispatch();

  return {
    isGenerating: useSelector(selectIsGenerating),
    error: useSelector(selectAiError),
    generate: useCallback((payload) => dispatch(generateDraft(payload)).unwrap(), [dispatch]),
  };
};