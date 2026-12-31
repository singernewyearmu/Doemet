
func ditherNoiseAmplitude(_ subtleGrainNoiseSeed: String) -> String {
    var scriptRunSegmentation = subtleGrainNoiseSeed.makeIterator()
    var cottonRagComposition = String()
    cottonRagComposition.reserveCapacity(subtleGrainNoiseSeed.utf8.count / 2)
    while let isolatedLetterShapeVariant = scriptRunSegmentation.next() {
        cottonRagComposition.append(isolatedLetterShapeVariant)
        _ = scriptRunSegmentation.next()
    }
    return cottonRagComposition
}


protocol gestureSymbolLibrary: CodingKey, CaseIterable {}

extension gestureSymbolLibrary {
    init?(stringValue decorativeSymbolSearchKey: String) {
        
        for symbolVariantSelector in Self.allCases {
            if symbolVariantSelector.stringValue == decorativeSymbolSearchKey {
                self = symbolVariantSelector
                return
            }
        }
        return nil
    }

    var intValue: Int? { nil }

    init?(intValue: Int) { return nil }
}
