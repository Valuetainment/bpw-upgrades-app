import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router"
import { Layout } from "./components/Layout"
import { FlowPage } from "./screens/FlowPage"

const previewRoute = () => {
  if (!import.meta.env.DEV) return null
  const PreviewPage = lazy(() => import("./screens/PreviewPage"))
  return (
    <Route
      path="/preview/:state?"
      element={
        <Suspense>
          <PreviewPage />
        </Suspense>
      }
    />
  )
}

const preview = previewRoute()

const App = () => {
  return (
    <Layout>
      <Routes>
        {preview}
        <Route path="*" element={<FlowPage />} />
      </Routes>
    </Layout>
  )
}

export default App
