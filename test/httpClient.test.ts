import { beforeEach, describe, expect, it, vi } from 'vitest'
import createFetchMock from 'vitest-fetch-mock'
import { HttpClient } from '../src'

const fetchMock = createFetchMock(vi)

describe('httpClient', () => {
    beforeEach(() => {
        fetchMock.enableMocks()
        fetchMock.resetMocks()
    })

    it('should make a GET request', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient()
        const data = (await client.get('https://myapi.com/v1').json()) as {
            id: string
        }[]
        expect(data[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.method).toEqual('GET')
        expect(request.url).toEqual('https://myapi.com/v1')
    })
    it('should make a GET request with template parameters', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient()
        const data = (await client
            .get({
                template: 'https://myapi.com/v1/:name',
                params: { name: 'example' },
            })
            .json()) as {
            id: string
        }[]
        expect(data[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual('https://myapi.com/v1/example')
    })
    it('should make a GET request with template and query parameters', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient()
        const data = (await client
            .get({
                template: 'https://myapi.com/v1/:type',
                params: { type: 'alpha', codes: ['col', 'pe', 'at'] },
            })
            .json()) as {
            id: string
        }[]
        expect(data[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual(
            'https://myapi.com/v1/alpha?codes=col,pe,at',
        )
    })
    it('should make a GET request with template and query parameters and prefix url', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        const data = (await client
            .get({
                template: ':type',
                params: { type: 'alpha', codes: ['col', 'pe', 'at'] },
            })
            .json()) as {
            id: string
        }[]
        expect(data[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual(
            'https://myapi.com/v1/alpha?codes=col,pe,at',
        )
    })
    it('should make a GET request with error', async () => {
        fetchMock.mockResponseOnce(() => ({ status: 404 }))
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        try {
            await client
                .get({
                    template: ':type',
                    params: { type: 'alpha', codes: ['col', 'pe', 'at'] },
                })
                .json()
        }
        catch (error) {
            expect((error as { response: { status: number } }).response.status).toBe(404)
        }
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual(
            'https://myapi.com/v1/alpha?codes=col,pe,at',
        )
    })
    it('passes the ky 2 hook state and exposes parsed HTTP error data', async () => {
        fetchMock.mockResponseOnce(JSON.stringify({ title: 'Forbidden' }), {
            status: 403,
            headers: { 'Content-Type': 'application/problem+json' },
        })
        const afterResponse = vi.fn()
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
            hooks: {
                beforeRequest: [({ request }) => request.headers.set('X-Trace', 'abc')],
                afterResponse: [({ request, response }) => {
                    afterResponse(request.url, request.headers.get('X-Trace'), response.status)
                }],
            },
        })

        await expect(client.get('users')).rejects.toMatchObject({
            name: 'HTTPError',
            data: { title: 'Forbidden' },
        })
        expect(afterResponse).toHaveBeenCalledWith('https://myapi.com/v1/users', 'abc', 403)
    })
    it('can abort a request even when the caller provides a signal', async () => {
        const client = new HttpClient({ prefix: 'https://myapi.com/v1' })
        const external = new AbortController()
        const { responsePromise, abort, signal } = client.request('get', 'alpha', {
            signal: external.signal,
        })
        abort('Aborted')
        await expect(responsePromise).rejects.toBeDefined()
        expect(signal.aborted).toBe(true)
        expect(signal.reason).toBe('Aborted')
        expect(external.signal.aborted).toBe(false)
    })
})
