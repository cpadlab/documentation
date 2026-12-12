import Layout from "./components/layout/layout";
import { ContentProvider } from "./context/content";
import { ThemeProvider } from "./context/theme";

export default function App() {
    return (
        <ThemeProvider>
            <ContentProvider>
                <Layout />
            </ContentProvider>
        </ThemeProvider>
    );
}
