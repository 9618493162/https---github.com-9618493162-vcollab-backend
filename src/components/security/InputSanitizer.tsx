import DOMPurify from 'dompurify'

export const sanitizeInput = (input: string): string => {
  return DOMPurify.sanitize(input, {
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: []
  })
}

export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'code', 'pre'],
    ALLOWED_ATTR: ['href', 'target', 'rel']
  })
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  return emailRegex.test(email)
}

export const validateMeetingId = (meetingId: string): boolean => {
  // Meeting IDs should be alphanumeric and 10-12 characters
  const meetingIdRegex = /^[a-zA-Z0-9]{10,12}$/
  return meetingIdRegex.test(meetingId)
}

export const validateUsername = (username: string): boolean => {
  // Username: 3-30 chars, alphanumeric, underscores, hyphens
  const usernameRegex = /^[a-zA-Z0-9_-]{3,30}$/
  return usernameRegex.test(username)
}

interface SanitizedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onSanitizedChange?: (value: string) => void
}

export function SanitizedInput({ onSanitizedChange, onChange, ...props }: SanitizedInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = sanitizeInput(e.target.value)
    onSanitizedChange?.(sanitized)
    
    // Create new event with sanitized value
    const newEvent = { ...e, target: { ...e.target, value: sanitized } }
    onChange?.(newEvent as any)
  }

  return <input {...props} onChange={handleChange} />
}
