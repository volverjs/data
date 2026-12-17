import { beforeEach, describe, expect, it, vi } from 'vitest'
import createFetchMock from 'vitest-fetch-mock'
import { HttpClient, RepositoryHttp, TimeoutError } from '../src'

const fetchMock = createFetchMock(vi)

describe('repositoryHttp', () => {
    beforeEach(() => {
        fetchMock.enableMocks()
        fetchMock.resetMocks()
    })

    it('should read', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        const repository = new RepositoryHttp<{ id: string }>(client, ':type')
        const { responsePromise } = repository.read({
            type: 'alpha',
            codes: ['col', 'pe', 'at'],
        })
        const { data, ok } = await responsePromise
        expect(ok).toBe(true)
        expect(data?.[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual(
            'https://myapi.com/v1/alpha?codes=col,pe,at',
        )
    })
    it('rejects every shared read on invalid JSON and allows another request', async () => {
        fetchMock.mockResponseOnce('not JSON')
        const repository = new RepositoryHttp(new HttpClient(), 'https://myapi.com/users')
        const first = repository.read()
        const second = repository.read()
        const results = await Promise.allSettled([first.responsePromise, second.responsePromise])
        expect(results).toEqual([
            { status: 'rejected', reason: expect.any(SyntaxError) },
            { status: 'rejected', reason: expect.any(SyntaxError) },
        ])
        expect(fetchMock).toHaveBeenCalledTimes(1)

        fetchMock.mockResponseOnce('[]')
        await expect(repository.read().responsePromise).resolves.toMatchObject({ ok: true, data: [] })
        expect(fetchMock).toHaveBeenCalledTimes(2)
    })
    it('rejects a timeout instead of reporting a cancellation', async () => {
        const client = new HttpClient({
            timeout: 10,
            retry: 0,
            fetch: () => new Promise<Response>(() => {}),
        })
        const repository = new RepositoryHttp(client, 'https://myapi.com/users')
        const { responsePromise } = repository.read({}, { key: false })
        await expect(responsePromise).rejects.toBeInstanceOf(TimeoutError)
    })
    it('keeps the cancellation result for an external signal', async () => {
        const controller = new AbortController()
        controller.abort('navigation')
        const repository = new RepositoryHttp(new HttpClient(), 'https://myapi.com/users')
        const { responsePromise, signal } = repository.read({}, { key: false, signal: controller.signal })
        await expect(responsePromise).resolves.toMatchObject({ ok: false, aborted: true, abortReason: 'navigation' })
        expect(signal.aborted).toBe(true)
    })
    it('should stop a read request', async () => {
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        const repository = new RepositoryHttp(client, ':type?')
        const { responsePromise, abort } = repository.read({})
        abort('Aborted')
        const { ok, abortReason } = await responsePromise
        expect(ok).toBe(false)
        expect(abortReason).toBe('Aborted')
    })
    it('should merge 2 equals read requests', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        const repository = new RepositoryHttp<{ id: string }>(client, ':type')
        const { responsePromise: responsePromise1 } = repository.read({
            type: 'alpha',
            codes: ['col', 'pe', 'at'],
        })
        const { responsePromise: responsePromise2 } = repository.read({
            type: 'alpha',
            codes: ['col', 'pe', 'at'],
        })
        const { data: data1, ok: ok1 } = await responsePromise1
        const { data: data2, ok: ok2 } = await responsePromise2
        expect(ok1).toBe(true)
        expect(ok2).toBe(true)
        expect(data1?.[0].id).toBe('12345')
        expect(data2?.[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual(
            'https://myapi.com/v1/alpha?codes=col,pe,at',
        )
    })
    it('should merge 2 equals read request, first aborted', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        const repository = new RepositoryHttp<{ id: string }>(client, ':type')
        const { responsePromise: responsePromise1, abort } = repository.read({
            type: 'alpha',
            codes: ['col', 'pe', 'at'],
        })
        const { responsePromise: responsePromise2 } = repository.read({
            type: 'alpha',
            codes: ['col', 'pe', 'at'],
        })
        abort('Aborted')
        const { ok: ok1 } = await responsePromise1
        const { data: data2, ok: ok2 } = await responsePromise2
        expect(ok1).toBe(false)
        expect(ok2).toBe(true)
        expect(data2?.[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual(
            'https://myapi.com/v1/alpha?codes=col,pe,at',
        )
    })
    it('should merge 2 equals read request, second aborted', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]))
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        const repository = new RepositoryHttp<{ id: string }>(client, ':type')
        const { responsePromise: responsePromise1 } = repository.read({
            type: 'alpha',
            codes: ['col', 'pe', 'at'],
        })
        const { responsePromise: responsePromise2, abort } = repository.read({
            type: 'alpha',
            codes: ['col', 'pe', 'at'],
        })
        abort('Aborted')
        const { data: data1, ok: ok1 } = await responsePromise1
        const { ok: ok2 } = await responsePromise2
        expect(ok1).toBe(true)
        expect(ok2).toBe(false)
        expect(data1?.[0].id).toBe('12345')
        expect(fetchMock.mock.calls.length).toBe(1)
        const request = fetchMock.mock.calls[0][0] as Request
        expect(request.url).toEqual(
            'https://myapi.com/v1/alpha?codes=col,pe,at',
        )
    })
    it('should keep all language metadata when both headers are present', async () => {
        fetchMock.mockResponseOnce(JSON.stringify([{ id: '12345' }]), {
            headers: {
                'Content-Language': 'it',
                'Accept-Language': 'en',
                'X-Total-Count': '42',
            },
        })
        const client = new HttpClient({
            prefix: 'https://myapi.com/v1',
        })
        const repository = new RepositoryHttp<{ id: string }>(client, ':type')
        const { responsePromise } = repository.read({ type: 'alpha' })
        const { metadata } = await responsePromise
        expect(metadata).toEqual({
            contentLanguage: 'it',
            acceptLanguage: 'en',
            total: '42',
        })
    })
})
