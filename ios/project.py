"""Python 3 ile çalıştırıp Saturn.xcodeproj dosyasını Xcode'da açın."""
from pathlib import Path
import re
out=Path(__file__).parent/'Saturn.xcodeproj'
out.mkdir(exist_ok=True)
pbx="""// !$*UTF8*$!
{
 archiveVersion = 1;
 classes = {};
 objectVersion = 56;
 objects = {
 @01 = {isa = PBXProject; attributes = {LastUpgradeCheck = 1600;}; buildConfigurationList = @02; compatibilityVersion = "Xcode 14.0"; developmentRegion = tr; hasScannedForEncodings = 0; knownRegions = (tr, Base, en); mainGroup = @03; productRefGroup = @04; projectDirPath = ""; projectRoot = ""; targets = (@05);};
 @02 = {isa = XCConfigurationList; buildConfigurations = (@11,@12); defaultConfigurationIsVisible = 0; defaultConfigurationName = Release;};
 @03 = {isa = PBXGroup; children = (@06,@04); sourceTree = "<group>";};
 @04 = {isa = PBXGroup; children = (@07); name = Products; sourceTree = "<group>";};
 @05 = {isa = PBXNativeTarget; buildConfigurationList = @08; buildPhases = (@09,@13,@14); buildRules = (); dependencies = (); name = Saturn; productName = Saturn; productReference = @07; productType = "com.apple.product-type.application";};
 @06 = {isa = PBXFileReference; lastKnownFileType = sourcecode.swift; path = Saturn.swift; sourceTree = "<group>";};
 @07 = {isa = PBXFileReference; explicitFileType = wrapper.application; path = Saturn.app; sourceTree = BUILT_PRODUCTS_DIR;};
 @08 = {isa = XCConfigurationList; buildConfigurations = (@15,@16); defaultConfigurationIsVisible = 0; defaultConfigurationName = Release;};
 @09 = {isa = PBXSourcesBuildPhase; buildActionMask = 2147483647; files = (@10); runOnlyForDeploymentPostprocessing = 0;};
 @10 = {isa = PBXBuildFile; fileRef = @06;};
 @11 = {isa = XCBuildConfiguration; buildSettings = {SDKROOT = iphoneos; CLANG_ENABLE_MODULES = YES;}; name = Debug;};
 @12 = {isa = XCBuildConfiguration; buildSettings = {SDKROOT = iphoneos; CLANG_ENABLE_MODULES = YES;}; name = Release;};
 @13 = {isa = PBXFrameworksBuildPhase; buildActionMask = 2147483647; files = (); runOnlyForDeploymentPostprocessing = 0;};
 @14 = {isa = PBXResourcesBuildPhase; buildActionMask = 2147483647; files = (); runOnlyForDeploymentPostprocessing = 0;};
"""
for number,variant in [(15,'Debug'),(16,'Release')]:
    pbx+=" @%d = {isa = XCBuildConfiguration; name = %s; buildSettings = {"%(number,variant)+"""
 IPHONEOS_DEPLOYMENT_TARGET = 17.0;
 PRODUCT_NAME = Saturn;
 PRODUCT_BUNDLE_IDENTIFIER = org.saturn.localdesk;
 SWIFT_VERSION = 5.0;
 TARGETED_DEVICE_FAMILY = 1;
 GENERATE_INFOPLIST_FILE = YES;
 CURRENT_PROJECT_VERSION = 1;
 MARKETING_VERSION = 57.2.0;
 INFOPLIST_KEY_NSMicrophoneUsageDescription = "Sesli komut verildiğinde dinlemek için mikrofon gerekir.";
 INFOPLIST_KEY_NSSpeechRecognitionUsageDescription = "Sesli komutu bu cihazda yazıya çevirmek için izin gerekir.";
 INFOPLIST_KEY_UIApplicationSceneManifest_Generation = YES;
 INFOPLIST_KEY_UILaunchScreen_Generation = YES;
 CODE_SIGN_STYLE = Automatic;
 };};
"""
pbx+=" }; rootObject = @01; }\n"
(out/'project.pbxproj').write_text(re.sub(r'@(\d\d)',lambda m:m[1].zfill(24),pbx),encoding='utf8')
