import { GoogleGenAI, Type } from "@google/genai";
import { Task, CalendarEvent, TaskDetails } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const timelineResponseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.INTEGER },
      name: { type: Type.STRING },
      phase: { type: Type.STRING },
      start_date: { type: Type.STRING },
      end_date: { type: Type.STRING },
      dependencies: { type: Type.STRING },
    },
    required: ['id', 'name', 'phase', 'start_date', 'end_date', 'dependencies'],
  },
};

const calendarEventResponseSchema = {
    type: Type.OBJECT,
    properties: {
      event_summary: { type: Type.STRING },
      event_description: { type: Type.STRING },
      event_start_date: { type: Type.STRING },
      event_location: { type: Type.STRING },
    },
    required: ['event_summary', 'event_description', 'event_start_date', 'event_location'],
};

const taskDetailsResponseSchema = {
    type: Type.OBJECT,
    properties: {
        what: { type: Type.STRING },
        why: { type: Type.STRING },
        sub_task_groups: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    tasks: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    },
                    estimated_duration_months: { type: Type.INTEGER },
                },
                required: ['title', 'tasks', 'estimated_duration_months']
            }
        },
        notes: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING },
                    content: { type: Type.STRING },
                },
                required: ['title', 'content'],
            }
        },
    },
    required: ['what', 'why', 'sub_task_groups'],
};


export const generateTimeline = async (graduationDate: string): Promise<Task[]> => {
  const prompt = `
    **Role:** You are an expert academic advisor AI for the Instructional Leadership PhD with an Instructional Technology concentration at the University of Alabama.

    **Context:** Your knowledge base is the specific curriculum for this program. Key requirements:
    - **Program Structure:** The program requires 48 hours of coursework and 18 hours of dissertation research (AIL 699). The coursework is comprised of 16 courses: 7 Instructional Technology (AIL), 4 Research (BER), 2 Foundations, and 3 Electives.
    - **Major Milestones:** Coursework Completion, Comprehensive Exams (as a digital portfolio), Dissertation Prospectus (developed in AIL 689), Dissertation Proposal Defense, and Final Dissertation Defense.
    - **Key Course:** AIL 689 (Research in Instructional Technology) is a capstone coursework class where the dissertation prospectus is developed. It must be taken near the end of other coursework.

    **Task:** Generate a detailed project plan as a JSON object based on the user-provided target graduation date: ${graduationDate}. The plan should be an array of tasks. Each task must have an id, name, phase (Coursework, Exams, Dissertation), start_date (YYYY-MM-DD), and end_date (YYYY-MM-DD), and dependencies (the id of the task that must be completed first, or an empty string for the first task).

    **Rules:**
    - The plan must end with the graduation date. Include a final "Graduation" milestone.
    - You MUST include a distinct task named "Develop DRAFT Dissertation Prospectus (AIL 689)". This task represents the capstone course where the initial research plan is drafted. It should be in the "Coursework" phase, taken near the end of other coursework.
    - After passing the comprehensive exam, you MUST include a new, separate task named "Finalize and Present Prospectus". This is a short (approx. 1 month) task that bridges the exam and proposal phases. Its dependency must be the "Submit & Pass Comprehensive Exam Portfolio" task. It should be in the "Dissertation" phase.
    - The "Write and Defend Dissertation Proposal" phase takes about 3-4 months and its dependency MUST be the new "Finalize and Present Prospectus" task.
    - The "Finalize and Present Prospectus" task should be scheduled outside of the summer months (June, July, August) as faculty availability is limited. Adjust surrounding task dates if necessary to accommodate this.
    - Final Dissertation Defense must be completed 1-2 months before graduation to allow for revisions and submission.
    - The dissertation phase (from proposal defense to final defense) takes about 12-15 months. This is when the 18 dissertation credits are earned.
    - The Comprehensive Exam is a digital portfolio. The preparation and submission process takes about 3 months total. Break this into "Prepare Comprehensive Exam Portfolio" and "Submit & Pass Comprehensive Exam Portfolio".
    - All 48 hours of coursework (AIL, BER, Foundations, Electives) must be completed before starting the comprehensive exam portfolio. This will be the longest phase.
    - Ensure all dates are valid and logically sequential, working backwards from the graduation date.
    - Make sure the 'dependencies' field is correctly populated.
    - Create about 9-10 tasks in total to cover all major milestones accurately.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: timelineResponseSchema,
      },
    });
    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating timeline:", error);
    throw new Error("Failed to generate a valid timeline. The AI model may be temporarily unavailable.");
  }
};


export const generateCalendarEvent = async (task: Task): Promise<CalendarEvent> => {
    const prompt = `
        **Role:** You are a data formatting assistant that converts JSON task objects into a structured format suitable for generating an ICS calendar file.

        **Context:** You will receive a single JSON object representing an academic milestone. The milestone has a name and an end_date. Your job is to create a new JSON object for a calendar event.

        **Task:** Generate a new JSON object with the following keys: event_summary, event_description, event_start_date, and event_location. The event should be treated as an all-day event that occurs on the end_date of the input task.

        **Rules:**
        - event_summary should be "DEADLINE: [Task Name]".
        - event_description should be a brief, encouraging reminder about the importance of this milestone.
        - event_start_date must be the same as the input end_date in YYYY-MM-DD format.
        - event_location should be "University of Alabama".

        **Input JSON:**
        ${JSON.stringify(task)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: calendarEventResponseSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating calendar event:", error);
        throw new Error("Failed to format calendar event.");
    }
};

export const getTaskDetails = async (task: Task): Promise<TaskDetails> => {
    let specificInstructions = '';
    
    if (task.name.toLowerCase().includes('comprehensive exam')) {
        specificInstructions = `
        **Special Instructions for 'Comprehensive Exam':**
        - You MUST explain that this is a "Comprehensive Examination Portfolio" (a website/wiki), not a traditional exam.
        - For 'sub_task_groups', create two phases, each with a realistic time estimate. 
        - Phase 1, "Content Gathering and Drafting", must have an estimated duration of 2 months and list key portfolio parts: "Draft Philosophy of IT Statement", "Draft Essay (Ethical Use or Prof. Dev.)", "Draft Specialized Topic Paper", "Review AIL Courses and select work samples", "Write reflections for each technology course".
        - Phase 2, "Portfolio Assembly and Review", must have an estimated duration of 1 month and include tasks like: "Build the portfolio website or wiki structure", "Upload all content and work samples", "Get feedback from your advisor or peers", "Final proofreading and submission".
        `;
    }

    if (task.name.toLowerCase().includes('finalize and present prospectus')) {
        specificInstructions = `
        **Special Instructions for 'Finalize and Present Prospectus':**
        - For the 'what' section, clearly explain that this step involves refining the DRAFT prospectus from AIL 689 into a final version for committee approval. You MUST note that this stage typically occurs during the Spring (Jan-May) or Fall (Sep-Dec) semesters, as faculty are generally unavailable during the summer. Mention that the meeting is scheduled for a 2-hour block, but usually lasts about 90 minutes (including a ~15-minute presentation and committee Q&A).
        - For the 'why' section, emphasize that this is the gateway to official dissertation research.
        - You MUST populate the 'notes' array with the following two key points:
          - First note object: 'title' should be "Scheduling Note", 'content' should be "After you send the prospectus to the committee, you must allow at least **two weeks** for their review. Therefore, the earliest a prospectus meeting can be scheduled is two weeks after the document is sent out."
          - Second note object: 'title' should be "Credit Eligibility", 'content' should be "Upon successfully presenting your prospectus, you become eligible to enroll in AIL 699 dissertation research credits. You will need to complete 18 credits of AIL 699 to graduate."
        - For 'sub_task_groups', create a single phase with an estimated duration of 1 month.
        - The phase title must be "Phase 1: Finalization and Presentation".
        - The tasks for this phase must include: "Incorporate feedback from your chair on the draft prospectus", "Produce a final, polished prospectus document", "Email the final prospectus directly to your committee members, making sure to CC your chair.", "Coordinate with your committee to schedule the prospectus meeting (book a 2-hour block, observing the two-week review period).", "Prepare for the presentation and Q&A: Develop a 10-15 minute presentation covering your background, problem statement, research questions, methods, and milestone plan, and prepare for the committee's questions by weaving together a solid premise, claims, and evidence."
        `;
    }

    if (task.name.toLowerCase().includes('dissertation proposal')) {
         specificInstructions = `
        **Special Instructions for 'Dissertation Proposal':**
        - For 'sub_task_groups', create exactly three logical phases. The sum of 'estimated_duration_months' for all groups MUST be exactly 3 months.
        - Phase 1, "Research and Outlining", MUST have a duration of 1 month and include tasks like "Solidify research questions with your advisor", "Develop a detailed chapter-by-chapter outline", and "Begin writing literature review (Chapter 2)".
        - Phase 2, "Drafting and IRB Prep", MUST have a duration of 1 month and include tasks like "Draft Chapters 1 and 3 (Methodology)", "Complete required CITI training for IRB", and "Prepare IRB application materials".
        - Phase 3, "Defense and Submission", MUST have a duration of 1 month and include tasks like "Schedule your proposal defense with the committee", "Prepare defense presentation slides", and "Submit IRB application upon proposal approval".
        `;
    }


    if (task.name.toLowerCase().includes('final dissertation defense')) {
        specificInstructions = `
        **Special Instructions for 'Final Dissertation Defense':**
        - For 'sub_task_groups', create three distinct phases with time estimates.
        - Phase 1, "Pre-Defense Preparation", MUST have a duration of 1 month and include tasks: "Send final draft to committee (at least 3-4 weeks prior)", "Prepare and rehearse defense presentation", "Confirm defense format (in-person/virtual) and technology".
        - Phase 2, "The Defense and Immediate Revisions", MUST have a duration of 1 month and include: "Successfully defend your research", "Take detailed notes on all committee feedback", "Make required revisions based on feedback".
        - Phase 3, "Post-Defense Submission", is critical, must have a duration of 1 month, and include: "Obtain all committee signatures on required forms", "Submit final dissertation to the Graduate School for formatting review ('dissertation cleaning')", and "Complete all final submission paperwork before the university deadline".
        `;
    }

    const prompt = `
        **Role:** You are an expert academic advisor AI for the Instructional Leadership, PhD program with an IT concentration at the University of Alabama.

        **Context:** The user has clicked on a specific milestone in their PhD timeline. You need to provide a detailed, encouraging, and actionable explanation for that milestone.

        **Task:** Generate a JSON object explaining the milestone: "${task.name}". The object must contain three keys: "what", "why", and "sub_task_groups". It may optionally contain a "notes" key.

        **Rules for JSON content:**
        - "what": A concise paragraph explaining what this milestone is according to the program specifics.
        - "why": A paragraph explaining why this milestone is a critical step in the PhD journey.
        - "notes": An optional array of objects for highlighting critical information. Each object must have a "title" and a "content" string.
        - "sub_task_groups": This MUST be an array of objects. Each object represents a distinct phase of the milestone. Each object must have a "title" (e.g., "Phase 1: Outlining and Drafting"), a "tasks" key (an array of 3-5 specific sub-tasks), and an "estimated_duration_months" key (an integer representing the time in months). This structure is mandatory.
        - "estimated_duration_months": For each sub-task group, provide a realistic integer estimate of the number of months it typically takes to complete that phase. This must be a number.

        ${specificInstructions}

        **Input Task:**
        ${JSON.stringify(task)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: taskDetailsResponseSchema,
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating task details:", error);
        throw new Error("Failed to get details for this task.");
    }
};