import AuthForm from './AuthForm'

export default function Login({ onRegister }: { onRegister: () => void }) {
  return (
    <AuthForm
      title="Welcome back"
      description="Log in to your Gambit account."
      options={
        <div className="mb-[26px] flex items-center justify-between gap-[9px] text-[13px] desktop:text-[14px]">
          <label className="flex cursor-pointer items-center gap-[9px]">
            <input className="size-4 cursor-pointer accent-accent" type="checkbox" />Remember me
          </label>
          <button type="button" className="font-semibold text-accent hover:underline">Forgot password?</button>
        </div>
      }
      action="Log in"
      prompt="Don’t have an account?"
      switchLabel="Sign up"
      onSwitch={onRegister}
    />
  )
}
