// swift-tools-version:5.9
import PackageDescription

let package = Package(
    name: "uruguay-cedula-de-identidad-with-swift",
    platforms: [.macOS(.v10_15), .iOS(.v13), .tvOS(.v13), .watchOS(.v6)],
    products: [
        .library(name: "PublicProjectsUruguayCedulaDeIdentidad", targets: ["PublicProjectsUruguayCedulaDeIdentidad"]),
    ],
    targets: [
        .target(name: "PublicProjectsUruguayCedulaDeIdentidad", path: "implementations/swift/Sources/PublicProjectsUruguayCedulaDeIdentidad"),
        .testTarget(name: "PublicProjectsUruguayCedulaDeIdentidadTests", dependencies: ["PublicProjectsUruguayCedulaDeIdentidad"], path: "implementations/swift/Tests/PublicProjectsUruguayCedulaDeIdentidadTests"),
    ]
)
