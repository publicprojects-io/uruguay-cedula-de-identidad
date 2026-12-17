cmake_minimum_required(VERSION 3.16)

project(uruguay_cedula_de_identidad
  VERSION 0.1.0
  DESCRIPTION "Validate the Identity Card Number of Uruguay"
  HOMEPAGE_URL "https://github.com/publicprojects-io/uruguay-cedula-de-identidad/tree/main/implementations/cpp"
  LANGUAGES CXX)

include(GNUInstallDirs)

# The header-only library: link publicprojects::uruguay_cedula_de_identidad to get the include path and C++17.
add_library(uruguay_cedula_de_identidad INTERFACE)
add_library(publicprojects::uruguay_cedula_de_identidad ALIAS uruguay_cedula_de_identidad)
target_include_directories(uruguay_cedula_de_identidad INTERFACE
  $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
  $<INSTALL_INTERFACE:${CMAKE_INSTALL_INCLUDEDIR}>)
target_compile_features(uruguay_cedula_de_identidad INTERFACE cxx_std_17)

# cmake --install puts the header and a package configuration in place, so that
# find_package(uruguay_cedula_de_identidad CONFIG REQUIRED) provides publicprojects::uruguay_cedula_de_identidad.
install(TARGETS uruguay_cedula_de_identidad EXPORT uruguay_cedula_de_identidad-targets)
install(DIRECTORY include/ DESTINATION ${CMAKE_INSTALL_INCLUDEDIR})
install(EXPORT uruguay_cedula_de_identidad-targets
  FILE uruguay_cedula_de_identidadConfig.cmake
  NAMESPACE publicprojects::
  DESTINATION ${CMAKE_INSTALL_LIBDIR}/cmake/uruguay_cedula_de_identidad)

# The tests build only when this is the top-level project, not when it is fetched by another.
if(CMAKE_SOURCE_DIR STREQUAL CMAKE_CURRENT_SOURCE_DIR)
  option(BUILD_TESTING "Build the tests" ON)
  if(BUILD_TESTING)
    enable_testing()
    add_executable(test_uruguay_cedula_de_identidad tests/test_uruguay_cedula_de_identidad.cpp tests/second_unit.cpp)
    target_link_libraries(test_uruguay_cedula_de_identidad PRIVATE publicprojects::uruguay_cedula_de_identidad)
    set_target_properties(test_uruguay_cedula_de_identidad PROPERTIES CXX_EXTENSIONS OFF)
    if(MSVC)
      target_compile_options(test_uruguay_cedula_de_identidad PRIVATE /W4 /WX /utf-8)
    else()
      target_compile_options(test_uruguay_cedula_de_identidad PRIVATE -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion -Wshadow)
    endif()
    add_test(NAME test_uruguay_cedula_de_identidad COMMAND test_uruguay_cedula_de_identidad)
  endif()
endif()
