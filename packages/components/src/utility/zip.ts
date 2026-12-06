type ZippedTuple<T extends readonly (readonly unknown[])[]> = {
    [K in keyof T]: T[K] extends readonly (infer U)[] ? U : never
}

export default function zip<T extends readonly (readonly unknown[])[]>(
    ...arrays: T
): ZippedTuple<T>[] {
    if (arrays.length === 0) return []
    const length = Math.min(...arrays.map((arr) => arr.length))
    const result: ZippedTuple<T>[] = []
    for (let i = 0; i < length; i++) {
        result.push(arrays.map((arr) => arr[i]) as ZippedTuple<T>)
    }
    return result
}
