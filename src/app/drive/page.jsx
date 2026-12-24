import { Header } from "../site/Shell";
import Dive from "./Dive";
import "../home/home.css";
import "./drive.css";

export const metadata = {
  title: "Drive Nereo • PoliTOcean",
  description: "Take our underwater robot down to a seagrass meadow, in your browser.",
};
export const viewport = { viewportFit: "cover" };

export default function Page() {
  return <div className="flow drive" id="top">
    <Header />
    <Dive />
  </div>;
}
