type KUBIO_ENV = {
    // old ENVS
    live: bool,
    pro: bool,
    free: bool,
    internal: bool,
    dev: bool,
    all: bool,
    // New 
    NODE_ENV: string,
    IS_PRO: bool,
    IS_FREE: bool,
    WITH_INTERNALS: bool,
    AI_INTERNALS: bool,
    CLOUD_INTERNALS: bool,
} & Record<string, unknown>;

declare global {
    var KUBIO_ENV: KUBIO_ENV
}

interface Window {
    KUBIO_ENV: KUBIO_ENV
}


export { }
