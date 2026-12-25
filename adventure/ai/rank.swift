import Foundation
import NaturalLanguage

// Only an installed sentence embedding is used. Neither text nor vectors are logged.
let data = FileHandle.standardInput.readData(ofLength: 73729)
guard data.count <= 73728,
      let batch = try? JSONDecoder().decode([[String]].self, from: data),
      batch.count == 2, (1...4).contains(batch[0].count), (1...32).contains(batch[1].count),
      batch.joined().allSatisfy({ (1...320).contains($0.utf16.count) }),
      let model = NLEmbedding.sentenceEmbedding(for: .english) else { exit(1) }

func unit(_ text: String) -> [Double] {
    guard let v = model.vector(for: text) else { exit(1) }
    let norm = sqrt(v.reduce(0) { $0 + $1 * $1 })
    guard norm.isFinite && norm > 0 else { exit(1) }
    return v.map { $0 / norm }
}

let vectors = batch[1].map(unit)
let scores = batch[0].map { query in
    let q = unit(query)
    return vectors.map { p in
        let dot = zip(q, p).reduce(0.0) { $0 + $1.0 * $1.1 }
        return max(-1.0, min(1.0, dot))
    }
}
guard let output = try? JSONEncoder().encode(scores) else { exit(1) }
FileHandle.standardOutput.write(output)
