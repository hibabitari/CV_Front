/**
 * useAnalyse.js
 *
 * Hook React pour l'analyse IA.
 *
 * Utilise :
 *   analyseApi.lancerAnalyse(cvId, offreEmploiId) → POST /api/analyses
 *
 * L'offre est obligatoire : Spring Boot en a besoin pour construire
 * le job_description envoyé au service Python.
 */

import { useState, useCallback } from 'react';
import analyseApi from '../api/analyseApi';
import { useAnalyseStore } from '../store/useStore';
import { toast } from 'react-toastify';

export const useAnalyse = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const { setAnalyse, setRecommandations } = useAnalyseStore();

  /**
   * Lancer une analyse IA complète.
   *
   * @param {number} cvId            - ID du CV à analyser
   * @param {number} offreEmploiId   - ID de l'offre d'emploi cible
   * @returns {Promise<object|null>} - AnalyseResponse ou null en cas d'erreur
   */
  const lancerAnalyse = useCallback(async (cvId, offreEmploiId) => {
    if (!cvId || !offreEmploiId) {
      toast.warning('Veuillez sélectionner un CV et une offre d\'emploi.');
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      // POST /api/analyses  { cvId, offreEmploiId }
      // Spring Boot → Python FastAPI → résultat persisté en BDD
      const analyseResult = await analyseApi.lancerAnalyse(cvId, offreEmploiId);

      // Stocker dans le state global (Zustand)
      setAnalyse(analyseResult);
      setRecommandations(analyseResult.recommandations || []);

      toast.success('Analyse IA terminée avec succès !');
      return analyseResult;

    } catch (err) {
      const message = err?.response?.data?.message
        || err?.response?.data?.detail
        || 'Erreur lors de l\'analyse IA.';
      setError(message);
      toast.error(message);
      return null;

    } finally {
      setLoading(false);
    }
  }, [setAnalyse, setRecommandations]);

  /**
   * Charger une analyse existante par ID.
   *
   * @param {number} analyseId
   * @returns {Promise<object|null>}
   */
  const chargerAnalyse = useCallback(async (analyseId) => {
    setLoading(true);
    try {
      const analyseResult = await analyseApi.getAnalyseById(analyseId);
      setAnalyse(analyseResult);
      setRecommandations(analyseResult.recommandations || []);
      return analyseResult;
    } catch (err) {
      toast.error('Impossible de charger l\'analyse.');
      return null;
    } finally {
      setLoading(false);
    }
  }, [setAnalyse, setRecommandations]);

  /**
   * Charger toutes les analyses d'un CV.
   *
   * @param {number} cvId
   * @returns {Promise<object[]>}
   */
  const chargerAnalysesByCv = useCallback(async (cvId) => {
    try {
      return await analyseApi.getAnalysesByCV(cvId);
    } catch {
      return [];
    }
  }, []);

  return {
    loading,
    error,
    lancerAnalyse,
    chargerAnalyse,
    chargerAnalysesByCv,
  };
};
