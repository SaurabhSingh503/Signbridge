import { Route, Routes } from 'react-router-dom'
import Layout from './Layout'
import Welcome from './pages/Welcome'
import About from './pages/About'
import Setup from './pages/Setup'
import Conversation from './pages/Conversation'
import ComingSoon from './pages/ComingSoon'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Welcome />} />
        <Route path="about" element={<About />} />
        <Route path="setup" element={<Setup />} />
        <Route path="conversation" element={<Conversation />} />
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