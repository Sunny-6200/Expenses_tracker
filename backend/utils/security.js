const crypto = require('crypto')

const TOKEN_SECRET = process.env.JWT_SECRET || 'pocket-buddy-admin-secret'
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7

const toBase64Url = (value) => Buffer.from(value)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')

const fromBase64Url = (value = '') => {
    const normalized = value
        .replace(/-/g, '+')
        .replace(/_/g, '/')
    const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))

    return Buffer.from(`${normalized}${padding}`, 'base64').toString('utf-8')
}

const signToken = (payload) => {
    const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const enrichedPayload = {
        ...payload,
        exp: Date.now() + TOKEN_TTL_MS,
    }
    const body = toBase64Url(JSON.stringify(enrichedPayload))
    const signature = crypto
        .createHmac('sha256', TOKEN_SECRET)
        .update(`${header}.${body}`)
        .digest('base64url')

    return `${header}.${body}.${signature}`
}

const verifyToken = (token = '') => {
    const [header, body, signature] = token.split('.')

    if (!header || !body || !signature) {
        throw new Error('Invalid token format.')
    }

    const expectedSignature = crypto
        .createHmac('sha256', TOKEN_SECRET)
        .update(`${header}.${body}`)
        .digest('base64url')

    if (signature !== expectedSignature) {
        throw new Error('Token signature is invalid.')
    }

    const payload = JSON.parse(fromBase64Url(body))

    if (!payload.exp || payload.exp < Date.now()) {
        throw new Error('Token expired.')
    }

    return payload
}

const hashPassword = (password = '') => {
    const salt = crypto.randomBytes(16).toString('hex')
    const hash = crypto.scryptSync(password, salt, 64).toString('hex')

    return `${salt}:${hash}`
}

const isLegacySha256Hash = (value = '') => /^[a-f0-9]{64}$/i.test(value)

const verifyLegacyPassword = (password = '', storedPassword = '') => {
    const legacyHash = crypto.createHash('sha256').update(password).digest('hex')
    return storedPassword === legacyHash
}

const verifyPassword = (password = '', storedPassword = '') => {
    if (!storedPassword) {
        return false
    }

    if (isLegacySha256Hash(storedPassword)) {
        return verifyLegacyPassword(password, storedPassword)
    }

    const [salt, storedHash] = storedPassword.split(':')

    if (!salt || !storedHash) {
        return false
    }

    const computedHash = crypto.scryptSync(password, salt, 64).toString('hex')
    if (storedHash.length !== computedHash.length) {
        return false
    }
    return crypto.timingSafeEqual(Buffer.from(storedHash, 'hex'), Buffer.from(computedHash, 'hex'))
}

module.exports = {
    hashPassword,
    isLegacySha256Hash,
    signToken,
    verifyLegacyPassword,
    verifyPassword,
    verifyToken,
}
