import React, { useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { useGlobalContext } from '../../context/globalContext';
import { InnerLayout } from '../../styles/Layouts';
import IncomeItem from '../IncomeItem/IncomeItem';
import ExpenseForm from './ExpenseForm';

function Expenses() {
    const { expenses, getExpenses, deleteExpense, totalExpenses } = useGlobalContext();

    useEffect(() => {
        getExpenses();
    }, [getExpenses]);

    return (
        <ExpenseStyled>
            <InnerLayout>
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    Expenses
                </motion.h1>

                <motion.h2 
                    className="total-expense"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    Total Expense: <span>₹{totalExpenses()}</span>
                </motion.h2>

                <div className="expense-content">
                    {/* Form Section */}
                    <motion.div 
                        className="form-container"
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                    >
                        <ExpenseForm />
                    </motion.div>

                    {/* Expenses List */}
                    <motion.div 
                        className="expenses"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                    >
                        {expenses.length === 0 ? (
                            <motion.p 
                                className="no-expense"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                            >
                                No expenses added yet.
                            </motion.p>
                        ) : (
                            expenses.map((expense, index) => {
                                const { _id, title, amount, date, category, description, type } = expense;
                                return (
                                    <motion.div
                                        key={_id}
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 * index }}
                                    >
                                        <IncomeItem
                                            id={_id} 
                                            title={title} 
                                            description={description} 
                                            amount={amount} 
                                            date={date} 
                                            type={type}
                                            category={category} 
                                            indicatorColor="var(--color-green)"
                                            deleteItem={deleteExpense}
                                        />
                                    </motion.div>
                                );
                            })
                        )}
                    </motion.div>
                </div>
            </InnerLayout>
        </ExpenseStyled>
    );
}

const ExpenseStyled = styled.div`
    .total-expense {
        display: flex;
        justify-content: center;
        align-items: center;
        background: rgba(255, 255, 255, 0.04);
        backdrop-filter: blur(12px);
        border: 1px solid var(--color-border);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
        border-radius: 20px;
        padding: 1.2rem 2rem;
        margin: 1.5rem 0 2rem 0;
        font-size: 2.1rem;
        font-weight: 600;
        color: var(--primary-color);
        gap: 0.8rem;

        span {
            font-size: 2.6rem;
            font-weight: 800;
            color: var(--color-green);
        }
    }

    .expense-content {
        display: flex;
        gap: 2.5rem;
        flex-wrap: wrap;

        .form-container {
            flex: 1;
            min-width: 380px;
        }

        .expenses {
            flex: 2;
            min-width: 380px;
            display: flex;
            flex-direction: column;
            gap: 1.2rem;
        }
    }

    .no-expense {
        text-align: center;
        padding: 3rem 1rem;
        color: var(--primary-color2);
        font-size: 1.2rem;
        background: rgba(255, 255, 255, 0.03);
        border-radius: 16px;
        border: 1px dashed rgba(128, 185, 169, 0.22);
    }

    /* Responsive Design */
    @media (max-width: 1024px) {
        .expense-content {
            gap: 2rem;
        }
    }

    @media (max-width: 768px) {
        .expense-content {
            flex-direction: column;
            gap: 2rem;

            .form-container,
            .expenses {
                min-width: 100%;
            }
        }

        .total-expense {
            font-size: 1.8rem;
            padding: 1rem 1.5rem;

            span {
                font-size: 2.2rem;
            }
        }
    }
`;

export default Expenses;
