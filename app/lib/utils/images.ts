export function getS3UrlFromKey(key: string): string {
    return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

export function getImageUrl(
    image: { variants: { size: string; url: string }[] } | null | undefined,
    ...sizes: string[]
): string | null {
    if (!image?.variants?.length) return null;
    for (const size of sizes) {
        const url = image.variants.find(v => v.size === size)?.url;
        if (url) return url;
    }
    return image.variants[0]?.url ?? null;
}
