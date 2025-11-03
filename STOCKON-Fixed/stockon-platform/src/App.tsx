import { BrowserRouter } from 'react-router-dom'
import MainPage from './pages/MainPage'

function App() {
  return (
    <BrowserRouter>
      <div>
        <MainPage />
      </div>
    </BrowserRouter>
  )
}

export default App