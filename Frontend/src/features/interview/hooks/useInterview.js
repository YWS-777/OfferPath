import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api"
import { useCallback, useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"

const DEMO_REPORT = {
    _id: "demo",
    title: "Full-Stack Software Engineer (React & Node.js)",
    matchScore: 82,
    technicalQuestions: [
        {
            question: "How does React Context work under the hood, and when can it cause unnecessary re-renders?",
            intention: "Assess understanding of React state propagation and rendering performance.",
            answer: "Explain that every consumer re-renders when the Provider value reference changes. Splitting contexts or memoizing values prevents unnecessary re-renders."
        },
        {
            question: "How do HTTP-only cookies with JWT improve authentication security over localStorage?",
            intention: "Evaluate practical web security knowledge for MERN auth flows.",
            answer: "HTTP-only cookies cannot be read by client-side JavaScript, reducing XSS token theft risk. Mention SameSite, Secure, CORS credentials, and token blacklisting."
        }
    ],
    behavioralQuestions: [
        {
            question: "Tell me about a tricky full-stack bug you debugged across frontend and backend.",
            intention: "Understand systematic debugging and ownership across the stack.",
            answer: "Use the STAR method: describe the symptom, how you inspected network/console/server logs, isolated the root cause, fixed it, and verified end-to-end."
        }
    ],
    skillGaps: [
        { skill: "TypeScript", severity: "medium" },
        { skill: "Automated Integration Testing", severity: "medium" },
        { skill: "Distributed System Design", severity: "low" }
    ],
    preparationPlan: [
        {
            day: 1,
            focus: "React State, Routing & Performance",
            tasks: [
                "Review React hooks lifecycle, Context re-renders, and memoization.",
                "Practice protected routes and async error handling in React Router."
            ]
        },
        {
            day: 2,
            focus: "Node.js, Express & Auth Security",
            tasks: [
                "Walk through JWT signing, cookie flags, CORS preflight, and middleware error handling.",
                "Review MongoDB indexing and Mongoose schema validation."
            ]
        }
    ]
}

export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, report, setReport, reports, setReports, error, setError } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        setError(null)
        let response = null
        try {
            response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile })
            setReport(response.interviewReport)
        } catch (err) {
            console.error(err)
            setError(err.response?.data?.message || err.message || "Failed to generate interview report.")
        } finally {
            setLoading(false)
        }

        return response?.interviewReport ?? null
    }

    const getReportById = useCallback(async (id) => {
        if (id === "demo") {
            setError(null)
            setReport(DEMO_REPORT)
            setLoading(false)
            return DEMO_REPORT
        }
        setLoading(true)
        setError(null)
        let response = null
        try {
            response = await getInterviewReportById(id)
            setReport(response.interviewReport)
        } catch (err) {
            console.error(err)
            setError(err.response?.data?.message || err.message || "Failed to load interview report.")
        } finally {
            setLoading(false)
        }
        return response?.interviewReport ?? null
    }, [setError, setLoading, setReport])

    const getReports = useCallback(async () => {
        setLoading(true)
        let response = null
        try {
            response = await getAllInterviewReports()
            setReports(response.interviewReports)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }

        return response?.interviewReports ?? []
    }, [setLoading, setReports])

    const getResumePdf = async (interviewReportId) => {
        setLoading(true)
        setError(null)
        try {
            const response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ response ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        }
        catch (err) {
            console.error(err)
            setError(err.response?.data?.message || err.message || "Failed to download resume PDF.")
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [interviewId, getReportById, getReports])

    return { loading, report, reports, error, generateReport, getReportById, getReports, getResumePdf }

}