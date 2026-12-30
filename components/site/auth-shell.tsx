import Image from "next/image";

/** Login, register and the password pages: the form on one side, one real dish on the other. */
export function AuthShell({ title, lead, children }: { title: string; lead?: string; children: React.ReactNode }) {
  return (
    <div className="grid lg:min-h-[75vh] lg:grid-cols-2">
      <div className="world hidden items-center justify-center bg-world p-12 lg:flex"><Image src="/cut/cappuccino.webp" alt="" width={761} height={631} className="w-4/5 max-w-lg" /></div>
      <div className="mx-auto w-full max-w-lg px-5 py-10 lg:self-center">
        <h1 className="display text-4xl lg:text-5xl">{title}</h1>
        {lead && <p className="mt-3 text-lg">{lead}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </div>
  );
}
