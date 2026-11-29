import { Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import Welcome from './pages/Welcome'
import About from './pages/About'
import ComingSoon from './pages/ComingSoon'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Welcome />} />
        <Route path="about" element={<About />} />
        <Route
          path="setup"
          element={
            <ComingSoon
              part="Part 4"
              title="Camera setup"
              text="Explains why the camera is needed, asks permission only after you press a button, and shows a framing guide with clear error messages."
            />
          }
        />
        <Route
          path="conversation"
          element={
            <ComingSoon
              part="Part 6"
              title="Conversation"
              text="Live preview, prediction card, the “not sure, please repeat” state, editable text and an explicit Confirm step."
            />
          }
        />
        <Route
          path="vocabulary"
          element={
            <ComingSoon
              part="Part 8"
              title="Vocabulary and help"
              text="The supported signs, recording tips and known limitations, with reference material used only with permission."
            />
          }
        />
        <Route
          path="settings"
          element={
            <ComingSoon
              part="Part 8"
              title="Settings and privacy"
              text="Text size, contrast, speech options, camera and microphone explanations, and a clear-local-data button."
            />
          }
        />
        <Route
          path="*"
          element={
            <ComingSoon part="404" title="Page not found" text="That page doesn’t exist. Head back to the start." />
          }
        />
      </Route>
    </Routes>
  )
}