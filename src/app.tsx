import Layout from "./components/layout/layout";
import { ContentProvider } from "./context/content";

export default function App() {
  
    return (
        <ContentProvider>
            <Layout>

            </Layout>
        </ContentProvider>
    );
}