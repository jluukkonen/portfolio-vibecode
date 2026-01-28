import React from 'react';
import { ChartDataPoint } from './types';

export const CHART_DATA: ChartDataPoint[] = [
  { category: "Want to communicate (Global)", value: 5, fullMark: 5, fill: "#4f46e5" },
  { category: "Use English (Outside Class)", value: 5, fullMark: 5, fill: "#4f46e5" },
  { category: "Confidence (Express Opinion)", value: 4, fullMark: 5, fill: "#818cf8" },
  { category: "Confidence (Introduction)", value: 4, fullMark: 5, fill: "#818cf8" },
  { category: "Learning for School/Work", value: 3, fullMark: 5, fill: "#c7d2fe" },
  { category: "Use English (In Class)", value: 3, fullMark: 5, fill: "#c7d2fe" },
];

export const APP_TITLE = "Finding the Confidence to Speak";
export const APP_SUBTITLE = "Willingness to Communicate in a Japanese English Learner";
export const AUTHOR_NAME = "Joonas Luukkonen";

export const INTRO_TEXT = `
  Although many Japanese learners achieve solid grammatical knowledge, they often hesitate to speak English in real situations. 
  This phenomenon, noted widely in research, persists despite the Ministry of Education's emphasis on communication skills.
  The classroom culture remains teacher-centred, potentially inhibiting spontaneous speaking. This report explores "Willingness to Communicate" (WTC)
  as a key factor shaping how learners use English beyond formal lessons.
`;

export const THEORY_TEXT = `
  Willingness to Communicate (WTC) is defined as "the probability of engaging in communication when free to choose to do so" (MacIntyre et al., 1998).
  It depends on situational factors and enduring traits like motivation and self-confidence.
  
  Bandura's (1997) concept of "Self-Efficacy"—belief in one's ability to act effectively—plays a crucial role.
  
  In the Japanese context, Yashima (2002) introduced "International Posture": an openness toward other cultures and global communication, 
  which drives motivation often more than simple instrumental goals like passing exams.
`;

export const FINDINGS_TEXT = `
  The interviewee reported high confidence (5/5) in using English outside the classroom, particularly when communicating with foreigners.
  However, this willingness dropped (3/5) inside the classroom. This sharp contrast suggests that environmental factors—not just linguistic ability—
  dictate the willingness to speak.
  
  The "International Posture" was strong; the learner prioritized communicating with people from other countries over mere school requirements.
`;

export const CONCLUSION_TEXT = `
  The key limitation lies not in affective barriers like anxiety, but in the learning environment. 
  Japanese classrooms often emphasize accuracy and teacher authority, discouraging spontaneous interaction.
  Encouraging a more supportive, participatory environment could help learners transfer their high external confidence into the educational setting.
`;