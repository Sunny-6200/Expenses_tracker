import React, { useState } from 'react';
import styled from 'styled-components';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { useGlobalContext } from '../../context/globalContext';
import Button from '../Button/Button';
import { plus } from '../../utils/Icons';
import { motion } from 'framer-motion';

function ExpenseForm() {
    const { addExpense, error, setError } = useGlobalContext();

    const [inputState, setInputState] = useState({
        title: '',
        amount: '',
        date: null,        // Changed to null for better DatePicker handling
        category: '',
        description: '',
    });

    const { title, amount, date, category, description } = inputState;

    const handleInput = name => e => {
        setInputState({ ...inputState, [name]: e.target.value });
        if (error) setError('');
    };

    const handleSubmit = e => {
        e.preventDefault();
        addExpense(inputState);
        setInputState({
            title: '',
            amount: '',
            date: null,
            category: '',
            description: '',
        });
    };

    return (
        <ExpenseFormStyled
            as={motion.form}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            onSubmit={handleSubmit}
        >
            {error && <p className="error">{error}</p>}

            <motion.div 
                className="input-control"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
            >
                <input 
                    type="text" 
                    value={title}
                    name="title" 
                    placeholder="Expense Title"
                    onChange={handleInput('title')}
                    required
                />
            </motion.div>

            <motion.div 
                className="input-control"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
            >
                <input 
                    type="number" 
                    value={amount}  
                    name="amount" 
                    placeholder="Expense Amount"
                    onChange={handleInput('amount')} 
                    required
                />
            </motion.div>

            <motion.div 
                className="input-control"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
            >
                <DatePicker 
                    id="date"
                    placeholderText="Select Date"
                    selected={date}
                    dateFormat="dd/MM/yyyy"
                    onChange={(selectedDate) => {
                        setInputState({ ...inputState, date: selectedDate });
                    }}
                    className="date-picker"
                    required
                />
            </motion.div>

            <motion.div 
                className="selects input-control"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
            >
                <select 
                    required 
                    value={category} 
                    name="category" 
                    onChange={handleInput('category')}
                >
                    <option value="" disabled>Select Category</option>
                    <option value="education">Education</option>
                    <option value="groceries">Groceries</option>
                    <option value="health">Health</option>
                    <option value="subscriptions">Subscriptions</option>
                    <option value="takeaways">Takeaways</option>
                    <option value="clothing">Clothing</option>  
                    <option value="travelling">Travelling</option>  
                    <option value="other">Other</option>  
                </select>
            </motion.div>

            <motion.div 
                className="input-control"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
            >
                <textarea 
                    name="description" 
                    value={description} 
                    placeholder="Add a description or reference..."
                    rows="4"
                    onChange={handleInput('description')}
                />
            </motion.div>

            <motion.div 
                className="submit-btn"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
            >
                <Button 
                    name="Add Expense"
                    icon={plus}
                    type="submit"
                    bPad=".9rem 2rem"
                    bRad="50px"
                    bg="var(--color-accent)"
                    color="#fff"
                    hoverBg="#00ff9d"
                />
            </motion.div>
        </ExpenseFormStyled>
    );
}

const ExpenseFormStyled = styled.form`
    display: flex;
    flex-direction: column;
    gap: 1.8rem;
    background: rgba(255, 255, 255, 0.04);
    backdrop-filter: blur(12px);
    padding: 2.5rem;
    border-radius: 20px;
    border: 1px solid var(--color-border);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);

    .error {
        color: #ff6b6b;
        font-size: 0.95rem;
        text-align: center;
        margin-bottom: 0.5rem;
    }

    .input-control {
        position: relative;

        input, textarea, select, .date-picker {
            width: 100%;
            font-family: inherit;
            font-size: 1.05rem;
            padding: 1rem 1.2rem;
            border-radius: 12px;
            border: 1px solid var(--color-border);
            background: var(--color-input-bg);
            color: var(--primary-color);
            transition: all 0.3s ease;

            &:focus {
                outline: none;
                border-color: rgba(87, 209, 141, 0.6);
                box-shadow: 0 0 0 4px rgba(87, 209, 141, 0.14);
                background: rgba(255, 255, 255, 0.08);
            }

            &::placeholder {
                color: var(--primary-color3);
            }
        }

        textarea {
            resize: vertical;
            min-height: 100px;
        }

        .date-picker {
            cursor: pointer;
        }
    }

    .selects {
        select {
            color: var(--primary-color);
            cursor: pointer;
            background: var(--color-input-bg);

            &:focus {
                color: var(--primary-color);
            }

            option {
                background: var(--color-option-bg);
                color: var(--color-option-text);
            }

            option[value=""] {
                color: var(--color-option-muted);
            }
        }
    }

    .submit-btn {
        margin-top: 1rem;
        display: flex;
        justify-content: center;

        button {
            width: 100%;
            font-size: 1.1rem;
            font-weight: 800;
            transition: all 0.3s ease;

            &:hover {
                transform: translateY(-3px);
                box-shadow: 0 10px 25px rgba(87, 209, 141, 0.24);
            }
        }
    }

    /* Responsive Design */
    @media (max-width: 768px) {
        padding: 2rem 1.5rem;
        gap: 1.5rem;
        
        .input-control input,
        .input-control textarea,
        .input-control select {
            font-size: 1rem;
            padding: 0.95rem 1rem;
        }
    }

    @media (max-width: 480px) {
        padding: 1.8rem 1.2rem;
        border-radius: 16px;
    }
`;

export default ExpenseForm;
