import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-4 py-24 text-center">
      <p className="m-0 text-6xl font-bold text-[#139b45]">404</p>
      <h1 className="mb-0 mt-4 text-2xl font-semibold text-[#1f2d4a]">No encontramos esta página</h1>
      <p className="mx-auto mt-3 max-w-md text-slate-600">La dirección que buscas no existe o ha cambiado de sitio.</p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-lg bg-[#139b45] px-8 py-3 font-semibold text-white shadow-[0_2px_0_#0d7a35] hover:bg-[#0f8a3c]"
      >
        Ir al conversor
      </Link>
    </div>
  );
}
