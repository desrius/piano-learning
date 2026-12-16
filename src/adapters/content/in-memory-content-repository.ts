import type { ContentRepository } from "../../domain/learning/ports";
import {
  KEY_FOUNDATION_ACTIVITIES,
  KEY_FOUNDATION_LESSONS,
  KEY_FOUNDATION_SKILLS,
} from "../../features/key-foundations/catalog";

export const keyFoundationsContent: ContentRepository = {
  getActivity: (id) =>
    KEY_FOUNDATION_ACTIVITIES.find((activity) => activity.id === id),
  getLesson: (id) => KEY_FOUNDATION_LESSONS.find((lesson) => lesson.id === id),
  getSkill: (id) => KEY_FOUNDATION_SKILLS.find((skill) => skill.id === id),
};
