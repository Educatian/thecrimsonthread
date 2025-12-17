import { TaskDetails, CalendarEvent, Task } from '../types';

// Static task details for each milestone type
const staticTaskDetails: Record<string, TaskDetails> = {
    'coursework': {
        what: "Complete all required coursework for the PhD program. This includes 48 hours of coursework: 7 Instructional Technology (AIL) courses, 4 Research (BER) courses, 2 Foundations courses, and 3 Electives.",
        why: "Coursework provides the foundational knowledge and research skills necessary for conducting independent dissertation research. It's the longest phase of the program and builds your expertise in instructional technology.",
        sub_task_groups: [
            {
                title: "Phase 1: Core IT Courses",
                tasks: [
                    "Complete AIL core requirements",
                    "Build relationships with faculty advisors",
                    "Begin identifying research interests",
                    "Attend departmental seminars and events"
                ],
                estimated_duration_months: 12
            },
            {
                title: "Phase 2: Research Methods",
                tasks: [
                    "Complete BER research methodology courses",
                    "Learn qualitative and quantitative methods",
                    "Practice academic writing",
                    "Begin literature review exploration"
                ],
                estimated_duration_months: 12
            },
            {
                title: "Phase 3: Foundations & Electives",
                tasks: [
                    "Complete foundation courses",
                    "Select and complete elective courses",
                    "Refine dissertation topic ideas",
                    "Form preliminary dissertation committee"
                ],
                estimated_duration_months: 12
            }
        ]
    },
    'ail689': {
        what: "AIL 689 (Research in Instructional Technology) is the capstone coursework class where you develop your dissertation prospectus. This is a DRAFT prospectus that outlines your research plan.",
        why: "This course bridges coursework and dissertation research. The prospectus draft you develop here becomes the foundation for your formal dissertation proposal.",
        sub_task_groups: [
            {
                title: "Prospectus Development",
                tasks: [
                    "Define your research problem and questions",
                    "Conduct preliminary literature review",
                    "Draft methodology section",
                    "Create timeline and milestone plan",
                    "Get feedback from your advisor"
                ],
                estimated_duration_months: 4
            }
        ],
        notes: [
            {
                title: "Key Requirement",
                content: "This course should be taken near the end of your coursework, after completing most of your research methods courses."
            }
        ]
    },
    'comprehensive': {
        what: "The Comprehensive Examination is a digital portfolio (website/wiki), NOT a traditional written exam. You'll compile work samples from your coursework along with reflective essays demonstrating your growth as an instructional technology scholar.",
        why: "The portfolio demonstrates your mastery of the program's core competencies and your readiness to conduct independent dissertation research.",
        sub_task_groups: [
            {
                title: "Phase 1: Content Gathering and Drafting",
                tasks: [
                    "Draft Philosophy of IT Statement",
                    "Draft Essay (Ethical Use or Professional Development)",
                    "Draft Specialized Topic Paper",
                    "Review AIL Courses and select work samples",
                    "Write reflections for each technology course"
                ],
                estimated_duration_months: 2
            },
            {
                title: "Phase 2: Portfolio Assembly and Review",
                tasks: [
                    "Build the portfolio website or wiki structure",
                    "Upload all content and work samples",
                    "Get feedback from your advisor or peers",
                    "Final proofreading and submission"
                ],
                estimated_duration_months: 1
            }
        ]
    },
    'prospectus': {
        what: "After passing the comprehensive exam, you finalize the DRAFT prospectus from AIL 689 into a polished version for committee approval. This meeting is scheduled during Spring (Jan-May) or Fall (Sep-Dec) semesters, as faculty are generally unavailable during summer. The meeting is typically 90 minutes with a 15-minute presentation and committee Q&A.",
        why: "This is the gateway to official dissertation research. Successful defense makes you ABD (All But Dissertation) and eligible to enroll in dissertation credits.",
        sub_task_groups: [
            {
                title: "Finalization and Presentation",
                tasks: [
                    "Incorporate feedback from your chair on the draft prospectus",
                    "Produce a final, polished prospectus document",
                    "Email the final prospectus to committee members (CC your chair)",
                    "Coordinate with committee to schedule meeting (2-hour block)",
                    "Prepare 10-15 minute presentation covering background, problem, questions, methods"
                ],
                estimated_duration_months: 1
            }
        ],
        notes: [
            {
                title: "Scheduling Note",
                content: "After sending the prospectus to the committee, you must allow at least two weeks for their review before the meeting can be scheduled."
            },
            {
                title: "Credit Eligibility",
                content: "Upon successfully presenting your prospectus, you become eligible to enroll in AIL 699 dissertation research credits. You will need 18 credits of AIL 699 to graduate."
            }
        ]
    },
    'proposal': {
        what: "The dissertation proposal expands your prospectus into a full research plan with detailed literature review, methodology, and IRB preparation. You'll defend this before your committee.",
        why: "The proposal defense confirms your research plan is sound and gets committee approval before you begin data collection. IRB approval is required before any human subjects research.",
        sub_task_groups: [
            {
                title: "Phase 1: Research and Outlining",
                tasks: [
                    "Solidify research questions with your advisor",
                    "Develop detailed chapter-by-chapter outline",
                    "Begin writing literature review (Chapter 2)"
                ],
                estimated_duration_months: 1
            },
            {
                title: "Phase 2: Drafting and IRB Prep",
                tasks: [
                    "Draft Chapters 1 and 3 (Methodology)",
                    "Complete required CITI training for IRB",
                    "Prepare IRB application materials"
                ],
                estimated_duration_months: 1
            },
            {
                title: "Phase 3: Defense and Submission",
                tasks: [
                    "Schedule proposal defense with committee",
                    "Prepare defense presentation slides",
                    "Submit IRB application upon proposal approval"
                ],
                estimated_duration_months: 1
            }
        ]
    },
    'dissertation': {
        what: "Conduct your approved research, analyze data, and write your dissertation. This phase includes data collection, analysis, writing Chapters 4 and 5, and preparing for final defense.",
        why: "This is the culmination of your doctoral journey. You're contributing original knowledge to the field of instructional technology.",
        sub_task_groups: [
            {
                title: "Phase 1: Data Collection",
                tasks: [
                    "Implement your approved research methodology",
                    "Collect data according to IRB protocol",
                    "Maintain detailed research notes",
                    "Regular check-ins with your advisor"
                ],
                estimated_duration_months: 4
            },
            {
                title: "Phase 2: Analysis and Writing",
                tasks: [
                    "Analyze collected data",
                    "Write Chapter 4 (Results/Findings)",
                    "Write Chapter 5 (Discussion/Conclusions)",
                    "Revise earlier chapters based on findings"
                ],
                estimated_duration_months: 4
            },
            {
                title: "Phase 3: Revision and Preparation",
                tasks: [
                    "Full dissertation review with advisor",
                    "Address all feedback and revisions",
                    "Prepare for final defense",
                    "Send draft to committee (4 weeks before defense)"
                ],
                estimated_duration_months: 3
            }
        ]
    },
    'defense': {
        what: "The final dissertation defense is your opportunity to present and defend your research before your committee. After successful defense, you'll make required revisions and submit to the Graduate School.",
        why: "This is the final academic hurdle before earning your PhD. Successful defense and submission makes you Dr.!",
        sub_task_groups: [
            {
                title: "Phase 1: Pre-Defense Preparation",
                tasks: [
                    "Send final draft to committee (at least 3-4 weeks prior)",
                    "Prepare and rehearse defense presentation",
                    "Confirm defense format (in-person/virtual) and technology"
                ],
                estimated_duration_months: 1
            },
            {
                title: "Phase 2: Defense and Revisions",
                tasks: [
                    "Successfully defend your research",
                    "Take detailed notes on all committee feedback",
                    "Make required revisions based on feedback"
                ],
                estimated_duration_months: 1
            },
            {
                title: "Phase 3: Post-Defense Submission",
                tasks: [
                    "Obtain all committee signatures on required forms",
                    "Submit final dissertation to Graduate School for formatting review",
                    "Complete all final submission paperwork before university deadline"
                ],
                estimated_duration_months: 1
            }
        ]
    },
    'graduation': {
        what: "Congratulations! You've completed all requirements for the Doctor of Philosophy degree in Instructional Leadership with a concentration in Instructional Technology.",
        why: "This milestone represents the culmination of years of dedicated work. You are now Dr. and ready to contribute to the field as a scholar-practitioner.",
        sub_task_groups: [
            {
                title: "Final Steps",
                tasks: [
                    "Apply for graduation by the deadline",
                    "Order regalia and announcements",
                    "Attend commencement ceremony",
                    "Celebrate your achievement!"
                ],
                estimated_duration_months: 1
            }
        ]
    }
};

// Match task name to static content key
const getTaskKey = (taskName: string): string => {
    const name = taskName.toLowerCase();

    if (name.includes('coursework') && !name.includes('ail 689')) return 'coursework';
    if (name.includes('ail 689') || name.includes('draft') && name.includes('prospectus')) return 'ail689';
    if (name.includes('comprehensive') || name.includes('portfolio')) return 'comprehensive';
    if (name.includes('finalize') && name.includes('prospectus')) return 'prospectus';
    if (name.includes('proposal')) return 'proposal';
    if (name.includes('dissertation') && !name.includes('proposal') && !name.includes('defense')) return 'dissertation';
    if (name.includes('defense') || name.includes('final dissertation')) return 'defense';
    if (name.includes('graduation')) return 'graduation';

    return 'coursework'; // default fallback
};

// Static function to get task details without API call
export const getStaticTaskDetails = (task: Task): TaskDetails => {
    const key = getTaskKey(task.name);
    return staticTaskDetails[key] || staticTaskDetails['coursework'];
};

// Static function to create calendar event without API call
export const createStaticCalendarEvent = (task: Task): CalendarEvent => {
    return {
        event_summary: `DEADLINE: ${task.name}`,
        event_description: `PhD Milestone: ${task.name}. This is an important step in your doctoral journey at the University of Alabama. Phase: ${task.phase}`,
        event_start_date: task.end_date,
        event_location: "University of Alabama"
    };
};
