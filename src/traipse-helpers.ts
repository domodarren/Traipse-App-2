import { QueryEncoder, URLSearchParams } from '@angular/http';

// these two classes implement a version of URLSearchParams that will properly urlencode
// a + symbol
export class TraipseQueryEncoder extends QueryEncoder {
    encodeKey(k: string): string {
        k = super.encodeKey(k);
        return k.replace(/\+/gi, '%2B');
    }
    encodeValue(v: string): string {
        v = super.encodeValue(v);
        return v.replace(/\+/gi, '%2B');
    }
}

export class TraipseSearchParams extends URLSearchParams {
    constructor() {
        super('', new TraipseQueryEncoder());
    }
}
