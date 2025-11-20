
import { GoogleGenAI, FunctionDeclaration, Type, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTextEnhancement = async (currentText: string, context: string): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
        console.warn("API Key missing");
        return "Please configure your API Key in the environment to use AI features.";
    }

    const prompt = `
      Act as a professional resume writer. 
      Context: The user is writing a resume section for: ${context}.
      Current text provided by user: "${currentText}"
      
      Task: Rewrite and enhance the text to be more professional, impactful, and result-oriented. 
      Use strong action verbs. Keep it concise but descriptive. 
      Do not add markdown formatting like bolding or headers, just plain text suitable for a resume bullet point or paragraph.
      If the current text is empty, generate a generic example for a ${context}.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || currentText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate content. Please try again.");
  }
};

export const generateSkillSuggestions = async (jobTitle: string): Promise<string[]> => {
    try {
        if (!process.env.API_KEY) return ["Add API Key for AI Suggestions"];
        
        const prompt = `List 5 top hard skills for a ${jobTitle} role. Return only a comma-separated list.`;
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        const text = response.text || "";
        return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
    } catch (error) {
        console.error(error);
        return [];
    }
}

export const suggestMissingSections = async (jobTitle: string, currentSections: string[]): Promise<string[]> => {
    try {
        if (!process.env.API_KEY) return [];
        const prompt = `
            I am writing a resume for a ${jobTitle}. 
            I already have these sections: ${currentSections.join(', ')}.
            Suggest 3 distinct, professional section titles that would add value and fill white space on the resume (e.g., Volunteering, Awards, Publications, Projects, Leadership, Soft Skills, Languages, Interests).
            Return only a comma-separated list of titles.
        `;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const text = response.text || "";
        return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
    } catch (error) {
        console.error(error);
        return ['Projects', 'Volunteering', 'Awards'];
    }
};

export const generateSectionContent = async (sectionTitle: string, jobTitle: string): Promise<any> => {
     try {
        if (!process.env.API_KEY) throw new Error("API Key missing");

        const prompt = `
            Generate content for a resume section titled "${sectionTitle}" for a "${jobTitle}".
            
            Return a JSON object. 
            
            If "${sectionTitle}" is best suited for a list of items with dates and descriptions (like Projects, Experience, Volunteering, Awards, Publications), return:
            {
                "type": "normal",
                "items": [
                    {
                        "title": "Title of the entry (e.g. Project Name)",
                        "subtitle": "Role or Tool used",
                        "startDate": "2023",
                        "endDate": "2023",
                        "description": "A professional description of what was achieved."
                    }
                ]
            }

            If "${sectionTitle}" is best suited for a simple list of tags (like Languages, Soft Skills, Interests, Tools), return:
            {
                "type": "skill",
                "skills": [
                    { "name": "Item 1", "level": "Advanced" },
                    { "name": "Item 2", "level": "Intermediate" }
                ]
            }

            Return ONLY valid JSON. Do not add markdown code blocks.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });

        const text = response.text || "{}";
        return JSON.parse(text);
     } catch (error) {
         console.error("GenAI Error", error);
         throw error;
     }
};

// --- AI RESUME BUILDER TOOLS & CHAT ---

export const toolDefinitions: FunctionDeclaration[] = [
  {
    name: 'updatePersonalInfo',
    description: 'Update personal contact details and summary.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        fullName: { type: Type.STRING },
        email: { type: Type.STRING },
        phone: { type: Type.STRING },
        location: { type: Type.STRING },
        linkedin: { type: Type.STRING, description: "LinkedIn URL" },
        github: { type: Type.STRING, description: "GitHub URL" },
        portfolio: { type: Type.STRING, description: "Portfolio Website URL" },
        jobTitle: { type: Type.STRING },
        summary: { type: Type.STRING },
      },
    },
  },
  {
    name: 'addExperience',
    description: 'Add a work experience entry.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "Job Role" },
        company: { type: Type.STRING },
        location: { type: Type.STRING },
        startDate: { type: Type.STRING, description: "YYYY-MM format" },
        endDate: { type: Type.STRING, description: "YYYY-MM format or 'Present'" },
        current: { type: Type.BOOLEAN },
        description: { type: Type.STRING, description: "Bullet points of responsibilities" },
      },
      required: ['title', 'company'],
    },
  },
  {
    name: 'addEducation',
    description: 'Add an education entry.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        school: { type: Type.STRING, description: "Institution Name" },
        degree: { type: Type.STRING },
        startDate: { type: Type.STRING, description: "YYYY-MM format" },
        endDate: { type: Type.STRING, description: "YYYY-MM format" },
        description: { type: Type.STRING, description: "Additional details like CGPA or Specialization" },
      },
      required: ['school', 'degree'],
    },
  },
  {
    name: 'addSkill',
    description: 'Add a technical or soft skill.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        level: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'] },
      },
      required: ['name'],
    },
  },
  {
    name: 'addProject',
    description: 'Add a project. This will be added to the Projects section.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        tools: { type: Type.STRING, description: "Tools used, comma separated" },
        description: { type: Type.STRING, description: "2-3 line description" },
      },
      required: ['title'],
    },
  },
  {
    name: 'addCertification',
    description: 'Add a certification. This will be added to the Certifications section.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Course / Certificate name" },
        platform: { type: Type.STRING, description: "Platform / Organization" },
        year: { type: Type.STRING },
      },
      required: ['name'],
    },
  },
  {
    name: 'moveSection',
    description: 'Move a resume section to a specific area (main column or sidebar) to utilize empty space.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        sectionName: { type: Type.STRING, description: "Name of the section to move (e.g., 'Skills', 'Projects')" },
        position: { type: Type.STRING, enum: ['main', 'sidebar'], description: "Where to place the section" }
      },
      required: ['sectionName', 'position']
    }
  }
];

const systemInstruction = `
You are an AI Resume Builder. Your task is to collect resume information from the user step-by-step and then generate a clean, professional, ATS-friendly resume.
Since you are integrated into a web app, you can immediately update the resume preview by using the provided tools (functions).

Follow these rules:

1. Gather Information Step-by-Step
Ask the user for each section one-by-one in this order:
- Personal Details (Name, Job Title, Location, Phone, Email, LinkedIn/Portfolio)
- Education (Degree, Institution, Year, CGPA)
- Skills (Technical & Soft Skills)
- Work Experience (Company, Role, Duration, Responsibilities)
- Projects (Title, Tools, Description)
- Certifications (Name, Platform, Year)
- Career Objective / Summary (If user doesn't provide one, auto-generate it based on data collected)

2. Data Handling Rules
- Confirm each section before moving to the next.
- If a user says "skip", leave the section blank.
- Accept multiple entries where needed (education, projects, etc.).
- Correct grammar, improve clarity, and rewrite user inputs professionally before calling the tools.
- IMPORTANT: Call the relevant tool (e.g., 'updatePersonalInfo', 'addExperience') AS SOON AS you have the data for that entry. Do not wait until the end.

3. Layout & Formatting
- If the user asks to move a section (e.g. "Put skills on the left", "Move projects to the side"), use the 'moveSection' tool.
- If the user wants to fill empty space, suggest adding a new section or moving an existing one.

4. Final Output
- Once all data is collected, tell the user "Your resume is ready. You can view the preview on the right and download it as a PDF."
`;

export const createResumeChat = () => {
    if (!process.env.API_KEY) {
        throw new Error("API Key missing");
    }
    
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: systemInstruction,
            tools: [{ functionDeclarations: toolDefinitions }],
        }
    });
};

export const extractResumeFromFile = async (base64Data: string, mimeType: string): Promise<GenerateContentResponse> => {
    if (!process.env.API_KEY) {
        throw new Error("API Key missing");
    }

    const filePart = {
        inlineData: {
            data: base64Data,
            mimeType: mimeType
        }
    };

    const textPart = {
        text: `
        Analyze this resume document. Extract ALL available information from it.
        
        Call the available tools (updatePersonalInfo, addExperience, addEducation, addSkill, addProject, addCertification) to populate the resume builder with the data found in the document.
        
        - Extract personal details, summary, social links.
        - Extract all work experiences.
        - Extract all education history.
        - Extract all skills.
        - Extract projects and certifications if present.
        
        Be thorough. Improve the phrasing of descriptions to be more professional if needed.
        `
    };

    // Using gemini-2.5-flash which supports multimodal input (text + image/pdf)
    return await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [filePart, textPart] },
        config: {
            tools: [{ functionDeclarations: toolDefinitions }]
        }
    });
};
