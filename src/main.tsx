import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './context/AuthContext'
import { SettingsProvider } from './context/SettingsContext'
import { ThemeProvider } from './context/ThemeContext'
import { TransactionsProvider } from './hooks/useTransactions'
import { FixedExpensesProvider } from './hooks/useFixedExpenses'
import { SavingsGoalsProvider } from './hooks/useSavingsGoals'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <TransactionsProvider>
          <FixedExpensesProvider>
            <SavingsGoalsProvider>
              <SettingsProvider>
                <ThemeProvider>
                  <App />
                </ThemeProvider>
              </SettingsProvider>
            </SavingsGoalsProvider>
          </FixedExpensesProvider>
        </TransactionsProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
