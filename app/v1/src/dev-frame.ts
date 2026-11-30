import { bunDevFramePlugin } from "@lazurio/module-kit";

// The DEV frame, registered in `bunfig.toml`: only a development run with
// LAZURIO_RUNTIME_SHELL_SCRIPT set gets Lazurio's shell and
// `<lazurio-buddy version="dev">`; any other run serves the page unchanged.
// No `lang`: the App speaks Czech and English, so the element takes the
// language from the document.
export default bunDevFramePlugin();
