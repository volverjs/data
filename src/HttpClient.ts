import type { Hooks, Input, KyInstance, KyResponse, Options, ResponsePromise, RetryOptions } from 'ky'
import type { ParamMap } from './types.js'
import type { UrlBuilderInstance, UrlBuilderOptions } from './UrlBuilder.js'
import ky, { HTTPError, TimeoutError } from 'ky'
import { UrlBuilder } from './UrlBuilder.js'

type HttpMethod = NonNullable<Options['method']>
type KyHeadersInit = NonNullable<RequestInit['headers']> | Record<string, string | undefined>

export type HttpClientResponse = KyResponse
export type HttpClientResponsePromise = ResponsePromise
export type HttpClientOptions = Omit<Options, 'searchParams'> & {
    searchParams?: UrlBuilderOptions
}
export type HttpClientRequestOptions = HttpClientOptions & {
    abortController?: AbortController
}
export type HttpClientMethod = HttpMethod
export type HttpClientHeaders = KyHeadersInit
export type HttpClientRetryOptions = RetryOptions
export type HttpClientHooks = Hooks
export type HttpClientInput = Input
export type HttpClientUrlTemplate = {
    template: string
    params: ParamMap
}
export type HttpClientInputTemplate = Input | HttpClientUrlTemplate

export interface HttpClientInstance {
    get: (
        url: HttpClientInputTemplate,
        options?: HttpClientOptions,
    ) => HttpClientResponsePromise
    post: (
        url: HttpClientInputTemplate,
        options?: HttpClientOptions,
    ) => HttpClientResponsePromise
    put: (
        url: HttpClientInputTemplate,
        options?: HttpClientOptions,
    ) => HttpClientResponsePromise
    delete: (
        url: HttpClientInputTemplate,
        options?: HttpClientOptions,
    ) => HttpClientResponsePromise
    patch: (
        url: HttpClientInputTemplate,
        options?: HttpClientOptions,
    ) => HttpClientResponsePromise
    head: (
        url: HttpClientInputTemplate,
        options?: HttpClientOptions,
    ) => HttpClientResponsePromise
    extend: (options: HttpClientOptions) => void
    clone: (options?: HttpClientOptions) => HttpClientInstance
    fetch: (request: Request) => HttpClientResponsePromise
    request: (
        method: HttpClientMethod,
        url: HttpClientInputTemplate,
        options?: HttpClientRequestOptions,
    ) => {
        responsePromise: HttpClientResponsePromise
        abort: (reason?: string) => void
        signal: AbortSignal
    }
    setBearerToken: (
        token: string | undefined | null,
        options?: { headerName?: string, prefix?: string },
    ) => void
    buildUrl: (
        url: HttpClientInputTemplate,
        options?: UrlBuilderOptions,
    ) => HttpClientInput
}
export type HttpClientInstanceOptions = HttpClientOptions & {
    client?: KyInstance
    urlBuilder?: UrlBuilderInstance
}

export { HTTPError, TimeoutError }

export class HttpClient implements HttpClientInstance {
    private _client: KyInstance
    private _urlBuilder: UrlBuilderInstance
    private _prefix: string | URL | undefined

    constructor(options: HttpClientInstanceOptions = {}) {
        const { client, urlBuilder, searchParams, ...clientOptions } = options
        this._client = client ?? ky.create(clientOptions)
        this._urlBuilder = urlBuilder ?? new UrlBuilder(searchParams)
        this._prefix = clientOptions.prefix
    }

    public get = (
        url: HttpClientInputTemplate,
        options: HttpClientOptions = {},
    ) => {
        const { searchParams, ...clientOptions } = options
        return this._client.get(this.buildUrl(url, searchParams), clientOptions)
    }

    public post = (
        url: HttpClientInputTemplate,
        options: HttpClientOptions = {},
    ) => {
        const { searchParams, ...clientOptions } = options
        return this._client.post(
            this.buildUrl(url, searchParams),
            clientOptions,
        )
    }

    public put = (
        url: HttpClientInputTemplate,
        options: HttpClientOptions = {},
    ) => {
        const { searchParams, ...clientOptions } = options
        return this._client.put(this.buildUrl(url, searchParams), clientOptions)
    }

    public delete = (
        url: HttpClientInputTemplate,
        options: HttpClientOptions = {},
    ) => {
        const { searchParams, ...clientOptions } = options
        return this._client.delete(
            this.buildUrl(url, searchParams),
            clientOptions,
        )
    }

    public patch = (
        url: HttpClientInputTemplate,
        options: HttpClientOptions = {},
    ) => {
        const { searchParams, ...clientOptions } = options
        return this._client.patch(
            this.buildUrl(url, searchParams),
            clientOptions,
        )
    }

    public head = (
        url: HttpClientInputTemplate,
        options: HttpClientOptions = {},
    ) => {
        const { searchParams, ...clientOptions } = options
        return this._client.head(
            this.buildUrl(url, searchParams),
            clientOptions,
        )
    }

    public request = (
        method: HttpClientMethod,
        url: HttpClientInputTemplate,
        options: HttpClientRequestOptions = {},
    ) => {
        const { abortController, signal: externalSignal, ...otherOptions } = options
        const { controller } = HttpClient.createAbortController(abortController)
        const signal = externalSignal
            ? AbortSignal.any([controller.signal, externalSignal])
            : controller.signal
        const verb = method.toLowerCase() as
            'get' | 'post' | 'put' | 'delete' | 'patch' | 'head'
        return {
            responsePromise: this[verb](url, { signal, ...otherOptions }),
            abort: (reason?: string) => controller.abort(reason),
            signal,
        }
    }

    public fetch = (request: Request) => {
        return this._client(request)
    }

    public extend = (options: HttpClientOptions = {}) => {
        const { searchParams, ...clientOptions } = options
        this._client = this._client.extend(clientOptions)
        this._prefix = clientOptions.prefix ?? this._prefix
        this._urlBuilder.extend(searchParams ?? {})
    }

    public clone = (options: HttpClientOptions = {}) => {
        const { searchParams, ...clientOptions } = options
        return new HttpClient({
            client: this._client.extend(clientOptions),
            urlBuilder: this._urlBuilder.clone(searchParams),
        })
    }

    public setBearerToken = (
        token: string | undefined | null,
        { headerName = 'Authorization', prefix = 'Bearer' } = {},
    ) => {
        this.extend({
            headers: {
                [headerName]: token ? `${prefix} ${token}` : undefined,
            },
        })
    }

    public get stop() {
        return this._client.stop
    }

    public buildUrl(
        url: HttpClientInputTemplate,
        options?: UrlBuilderOptions,
    ): HttpClientInput {
        const toReturn = HttpClient.buildUrl(url, options, this._urlBuilder)
        if (
            this._prefix
            && typeof toReturn === 'string'
            && toReturn?.startsWith('/')
        ) {
            return toReturn.slice(1)
        }
        return toReturn
    }

    public static readonly buildUrl = (
        url: HttpClientInputTemplate,
        options?: UrlBuilderOptions,
        builder?: UrlBuilderInstance,
    ) => {
        if (HttpClient.isUrlTemplate(url)) {
            const { template, params } = url as HttpClientUrlTemplate
            return builder
                ? builder.build(template, params, options)
                : UrlBuilder.build(template, params, options)
        }
        return url as HttpClientInput
    }

    private static isUrlTemplate(url: HttpClientInputTemplate) {
        return (
            typeof url === 'object'
            && url !== null
            && ((arrayOfKeys: string[]) =>
                ['template', 'params'].every(key =>
                    arrayOfKeys.includes(key),
                ))(Object.keys(url))
        )
    }

    public static readonly createAbortController = (
        abortController?: AbortController,
    ) => {
        const controller = abortController ?? new AbortController()
        const { signal } = controller
        return { controller, signal }
    }
}
