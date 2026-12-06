import { notFound } from "next/navigation";
import SponsorsPage from "./SponsorsPage";

export const metadata = {
    title: 'Sponsors - PoliTOcean',
}

// Page hidden for now: set SHOW_SPONSORS to true (and re-add the link in Header.jsx) to bring it back.
const SHOW_SPONSORS = false;

export default function Page() {
    if (!SHOW_SPONSORS) notFound();
    return <SponsorsPage />;
}
