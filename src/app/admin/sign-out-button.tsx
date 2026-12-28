import { signOutAdmin } from "@/app/admin/actions";
import { ButtonIcon } from "@/lib/button-icon";

export function SignOutButton() {
  return (
    <form action={signOutAdmin}>
      <button aria-label="Sign out" className="icon-button" title="Sign out" type="submit">
        <ButtonIcon className="icon-button__icon" name="sign-out" />
      </button>
    </form>
  );
}
