import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input, Textarea } from '../../components/common/Input';
import { submitDemoRequest } from '../../services/notificationService';
import { isValidEmail } from '../../utils/validators';

export const Contact: React.FC = () => {
  const [schoolName, setSchoolName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [studentCount, setStudentCount] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (schoolName.trim().length < 2 || contactName.trim().length < 2) {
      setError('Please enter your school name and contact person.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please provide a valid institutional or personal email address.');
      return;
    }
    if (message.trim().length < 5) {
      setError('Please share a brief note about your school workflow goals.');
      return;
    }

    setSubmitting(true);
    try {
      await submitDemoRequest({
        schoolName,
        contactName,
        email,
        phone,
        studentCount,
        message,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send request right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white py-16">
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#737373]">Contact & Pilot Requests</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111111] text-balance">
              Request a guided school demonstration
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#525252]">
              Share your school’s curriculum, term calendar, and current reporting workflow. Our onboarding team will arrange a live demonstration of the working prototype.
            </p>
            <div className="mt-8 space-y-4 border-t border-[#E5E5E5] pt-6 text-xs text-[#525252]">
              <div>
                <p className="font-semibold text-[#111111]">Regional Focus</p>
                <p className="mt-0.5">Harare & Nationwide Zimbabwean Secondary and Primary Schools</p>
              </div>
              <div>
                <p className="font-semibold text-[#111111]">Curricula Supported</p>
                <p className="mt-0.5">ZIMSEC O-Level & A-Level · Cambridge · Hybrid Grading Rules</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-[#E5E5E5] bg-[#F7F7F7] p-6 sm:p-8">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-[#111111]" />
                  <h2 className="mt-3 font-display text-xl font-semibold text-[#111111]">
                    Demonstration Request Recorded
                  </h2>
                  <p className="mt-2 text-sm text-[#525252] max-w-md mx-auto">
                    Thank you, {contactName}. Your request for {schoolName} has been saved securely for our onboarding team.
                  </p>
                  <Button
                    variant="secondary"
                    className="mt-6"
                    onClick={() => {
                      setSubmitted(false);
                      setSchoolName('');
                      setContactName('');
                      setEmail('');
                      setPhone('');
                      setStudentCount('');
                      setMessage('');
                    }}
                  >
                    Submit Another Request
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="School Name"
                      placeholder="e.g. Zambezi Heritage College"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      required
                    />
                    <Input
                      label="Contact Person"
                      placeholder="Full name and role"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Email Address"
                      type="email"
                      placeholder="principal@school.ac.zw"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <Input
                      label="Phone Number (Optional)"
                      placeholder="+263 77 ..."
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <Input
                    label="Approximate Student Enrolment (Optional)"
                    placeholder="e.g. 480 students"
                    value={studentCount}
                    onChange={(e) => setStudentCount(e.target.value)}
                  />
                  <Textarea
                    label="Workflow Focus"
                    rows={4}
                    placeholder="Tell us which modules matter most (e.g. Term Report Cards, Offline Lesson Planning, STEM Hub)..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                  {error && <p className="text-xs font-medium text-[#DC2626]">{error}</p>}
                  <Button type="submit" loading={submitting} className="w-full sm:w-auto">
                    Submit Demo Request
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
