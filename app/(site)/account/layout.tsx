import { ActionButton } from "@/components/action-button";
import { TabLinks } from "@/components/tab-links";
import { requirePage } from "@/lib/auth";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePage(["CUSTOMER"], "/account");
  return (
    <div className="wrap py-8 lg:py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-4xl lg:text-6xl">Salam, {user.name.split(" ")[0]}</h1>
        <ActionButton url="/api/auth/logout" goTo="/" className="btn btn-line btn-small">Log out</ActionButton>
      </div>
      {!user.emailVerified && (
        <div className="panel mb-6 flex flex-wrap items-center justify-between gap-3 p-4">
          <p>Your email <strong>{user.email}</strong> is not confirmed yet. Order updates and password resets go there.</p>
          <ActionButton url="/api/auth/resend" className="btn btn-line btn-small" done="Sent. Check your inbox.">Send the link again</ActionButton>
        </div>
      )}
      <TabLinks links={[["/account", "Overview"], ["/account/orders", "Orders"], ["/account/addresses", "Addresses"], ["/account/profile", "Profile"]]} />
      <div className="pt-8">{children}</div>
    </div>
  );
}
