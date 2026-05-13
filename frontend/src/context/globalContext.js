import React, { useContext, useState, useCallback } from "react"
import axios from 'axios'

const BASE_URL = "http://localhost:5000/api/v1/";

const GlobalContext = React.createContext()

export const GlobalProvider = ({ children }) => {
    const [incomes, setIncomes] = useState([])
    const [expenses, setExpenses] = useState([])
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    // ─── Helpers ────────────────────────────────────────────────────────────
    const clearError = () => setError(null)

    const handleError = (err) => {
        const message =
            err?.response?.data?.message ||
            err?.message ||
            "An unexpected error occurred."
        setError(message)
    }

    // ─── Income ─────────────────────────────────────────────────────────────
    const getIncomes = useCallback(async () => {
        setLoading(true)
        try {
            const { data } = await axios.get(`${BASE_URL}get-incomes`)
            setIncomes(data)
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }, [])

    const addIncome = async (income) => {
        setLoading(true)
        try {
            await axios.post(`${BASE_URL}add-income`, income)
            await getIncomes()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const deleteIncome = async (id) => {
        setLoading(true)
        try {
            await axios.delete(`${BASE_URL}delete-income/${id}`)
            await getIncomes()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const totalIncome = () =>
        incomes.reduce((sum, item) => sum + item.amount, 0)

    // ─── Expenses ───────────────────────────────────────────────────────────
    const getExpenses = useCallback(async () => {
        setLoading(true)
        try {
            const { data } = await axios.get(`${BASE_URL}get-expenses`)
            setExpenses(data)
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }, [])

    const addExpense = async (expense) => {          // ← renamed param: income → expense
        setLoading(true)
        try {
            await axios.post(`${BASE_URL}add-expense`, expense)
            await getExpenses()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const deleteExpense = async (id) => {
        setLoading(true)
        try {
            await axios.delete(`${BASE_URL}delete-expense/${id}`)
            await getExpenses()
        } catch (err) {
            handleError(err)
        } finally {
            setLoading(false)
        }
    }

    const totalExpenses = () =>
        expenses.reduce((sum, item) => sum + item.amount, 0) // ← renamed inner var

    // ─── Derived values ──────────────────────────────────────────────────────
    const totalBalance = () => totalIncome() - totalExpenses()

    const transactionHistory = () => {
        const typedIncomes = incomes.map((item) => ({ ...item, type: 'income' }))
        const typedExpenses = expenses.map((item) => ({ ...item, type: 'expense' }))

        return [...typedIncomes, ...typedExpenses]
            .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
            .slice(0, 3)
    }

    // ─── Extra utilities ─────────────────────────────────────────────────────
    const minIncome = () =>
        incomes.length ? Math.min(...incomes.map((i) => i.amount)) : 0

    const maxIncome = () =>
        incomes.length ? Math.max(...incomes.map((i) => i.amount)) : 0

    const minExpense = () =>
        expenses.length ? Math.min(...expenses.map((e) => e.amount)) : 0

    const maxExpense = () =>
        expenses.length ? Math.max(...expenses.map((e) => e.amount)) : 0

    // ─── Context value ───────────────────────────────────────────────────────
    return (
        <GlobalContext.Provider value={{
            // state
            incomes,
            expenses,
            error,
            loading,
            // income actions
            addIncome,
            getIncomes,
            deleteIncome,
            totalIncome,
            minIncome,
            maxIncome,
            // expense actions
            addExpense,
            getExpenses,
            deleteExpense,
            totalExpenses,
            minExpense,
            maxExpense,
            // shared
            totalBalance,
            transactionHistory,
            clearError,
            setError,
        }}>
            {children}
        </GlobalContext.Provider>
    )
}

export const useGlobalContext = () => useContext(GlobalContext)