import { useAIStore } from '../store/useAIStore';
import { useResumeStore } from '../store/useResumeStore';

export const useAIEnhance = () => {
  const enhanceSection = useAIStore((state) => state.enhanceSection);
  const suggestSkills = useAIStore((state) => state.suggestSkills);
  const updateActiveResumeFields = useResumeStore((state) => state.updateActiveResumeFields);
  const activeResume = useResumeStore((state) => state.activeResume);

  // Enhance Summary section
  const enhanceSummary = async (targetRole) => {
    if (!activeResume) return null;
    const original = activeResume.summary || 'Write a summary here';
    const enhanced = await enhanceSection('Summary', targetRole, original);
    if (enhanced) {
      updateActiveResumeFields({ summary: enhanced });
    }
    return enhanced;
  };

  // Enhance Work Experience bullet points
  const enhanceBullet = async (index, bulletIndex, targetRole) => {
    if (!activeResume || !activeResume.experience?.[index]) return null;
    
    const originalBullet = activeResume.experience[index].bullets[bulletIndex];
    if (!originalBullet) return null;

    const enhanced = await enhanceSection('Work Experience', targetRole, originalBullet);
    if (enhanced) {
      const updatedExperience = [...activeResume.experience];
      const updatedBullets = [...updatedExperience[index].bullets];
      updatedBullets[bulletIndex] = enhanced;
      updatedExperience[index] = {
        ...updatedExperience[index],
        bullets: updatedBullets
      };
      updateActiveResumeFields({ experience: updatedExperience });
    }
    return enhanced;
  };

  // Suggest skills based on target role
  const recommendSkills = async (targetRole) => {
    if (!activeResume) return [];
    const skillsList = await suggestSkills(targetRole, activeResume.skills || []);
    return skillsList;
  };

  return {
    enhanceSummary,
    enhanceBullet,
    recommendSkills
  };
};

export default useAIEnhance;
