import type { SubmitEventHandler } from "react";
import type { AuthFormProps } from "../../types/client";
import { PasswordField } from './PasswordField';

/** Share the email and password fields between login and registration while each screen supplies its own controls. */
export default function AuthForm({
  title, description, usernameField, options, registering = false,
  action, prompt, switchLabel, onSwitch, onSubmit,
}: AuthFormProps) {

  /** Prevent a page reload and pass the named form fields to the current screen’s submit handler. */
  const onFormSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    await onSubmit?.(formData)
  }

  return (
    <form className="w-full max-w-[410px] leading-[normal]" onSubmit={onFormSubmit}>
      <h1 className="text-[clamp(34px,3.1vw,46px)] leading-[1.15] font-bold tracking-[-0.055em]">{title}</h1>
      <p className="mt-2.5 mb-8 leading-normal text-muted">{description}</p>
      {/* Registration supplies a username field; both forms share email and password inputs. */}
      {usernameField}
      <label className="mb-5 grid gap-[9px] text-[14px] font-semibold">Email address
        <input name="email" className="auth-input" type="email" autoComplete="email" placeholder="Enter your email" />
      </label>
      <PasswordField registering={registering} />
      {/* Show feedback from the active form directly above its submit button. */}
      {options}
      <button className="h-13 w-full rounded-[10px] bg-[#14231f] font-semibold text-white hover:bg-[#23463b]" type="submit">{action}</button>
      {/* Switch between login and registration without submitting the current form. */}
      <p className="mt-[26px] text-center text-[15px] leading-normal text-muted">
        {prompt}{' '}
        <button type="button" className="font-semibold text-accent hover:underline" onClick={onSwitch}>{switchLabel}</button>
      </p>
    </form>
  )
}
