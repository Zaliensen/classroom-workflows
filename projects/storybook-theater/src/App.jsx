import { Suspense, lazy, useState } from "react"
import { PUBLICATION_READER } from "./publicationConfig.js"
import AnimatedWelcomeMenu from "./components/AnimatedWelcomeMenu"
import NameScreen from "./components/NameScreen"
import Level3LoadingScreen from "./level3/Level3LoadingScreen"

const StoryAppExperience = lazy(() => import("./StoryAppExperience"))

export default function App() {
  const [studentName, setStudentName] = useState(PUBLICATION_READER)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [startupStep, setStartupStep] = useState("welcome")
  const resolvedStudentName = studentName || "Student"
  const startupLoadingScreen = (
    <Level3LoadingScreen
      title={`Getting ${resolvedStudentName}'s story ready`}
      hint="Waking up the story builder"
    />
  )

  if (startupStep === "welcome") {
    return (
      <AnimatedWelcomeMenu
        onStart={() => setStartupStep("name")}
        soundEnabled={soundEnabled}
        toggleSound={() => setSoundEnabled((value) => !value)}
      />
    )
  }

  if (startupStep === "name") {
    return (
      <NameScreen
        onStart={(name) => {
          setStudentName(PUBLICATION_READER)
          setStartupStep("experience")
        }}
        soundEnabled={soundEnabled}
        toggleSound={() => setSoundEnabled((value) => !value)}
      />
    )
  }

  return (
    <Suspense fallback={startupLoadingScreen}>
      <StoryAppExperience
        initialName={resolvedStudentName}
        initialScreen="mode"
        initialSoundEnabled={soundEnabled}
      />
    </Suspense>
  )
}
