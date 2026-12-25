#include "wildrune/world.hpp"
#include "wildrune/core.hpp"
#include <algorithm>
#include <array>
#include <cmath>
#include <cstddef>
namespace wildrune {
namespace {
constexpr float kSpeed=3.6F,kRange=1.7F,kMargin=1.0F;
constexpr std::array<int,3> kGlyphs{1,0,2},kGates{1,2,0},kAngles{20,145,265};
constexpr int kAllParts=7;
const std::array<WorldRegionConfig,3> kRegions{{
 {"veiled-grove",24,24,{-8,6},{8.5F,-7.2F},
  {{{1,true,{-4.5F,5.5F}},{2,false,{-1.5F,2.5F}},{3,false,{1.5F,.5F}},{9,true,{4,7}},{10,true,{-8,-7}},{11,false,{8.5F,1.5F}}}},
  6,4,WorldPuzzleType::Sequence,{4.5F,-.5F},5,{8,-3},1,1,6,3,0,
  {{{-7.2F,8.2F},{0.5F,8.7F},{6.4F,-5.2F}}}},
 {"forgotten-hollow",24,24,{-8,8},{9,-8},
  {{{1,true,{-5,6}},{2,true,{-1,8}},{3,false,{-3,2}},{4,false,{2,3}},{5,false,{6,-1}},{}}},
  5,6,WorldPuzzleType::FlowRouting,{4,0},7,{8,-4},2,3,8,3,1,
  {{{-7,7},{0,-3},{7,5}}}},
 {"ancient-reach",26,26,{-9,9},{10,-9},
  {{{1,true,{-6,7}},{2,true,{-2,9}},{3,false,{-4,2}},{4,false,{1,3}},{5,false,{5,-1}},{6,false,{8,-5}}}},
  6,7,WorldPuzzleType::LightAlignment,{4,-2},8,{8,-5},2,4,9,3,2,
  {{{-7,8},{7,6},{10,-2}}}}
}};
float clamp_delta(float value){return std::isfinite(value)?std::clamp(value,0.0F,.1F):0.0F;}
int bits(int value){int n=0;while(value){n+=value&1;value>>=1;}return n;}
int norm(int d){int v=d%360;return v<0?v+360:v;}
int angle_diff(int a,int b){int d=std::abs(norm(a)-norm(b));return std::min(d,360-d);}
bool boolean(int value){return value==0||value==1;}
}
const WorldRegionConfig& world_region_config(int id){return kRegions[static_cast<std::size_t>(std::clamp(id,0,2))];}
WorldCore::WorldCore(){reset();}
void WorldCore::reset(){
 state_={};state_.version=1;state_.active_region=0;state_.completed=0;
 for(int i=0;i<3;++i){auto& p=state_.regions[static_cast<std::size_t>(i)];const auto& c=world_region_config(i);p.player_x=c.entry.x;p.player_z=c.entry.z;p.puzzle_values={-1,-1,-1};}
}
WorldRegionSaveData& WorldCore::current(){return state_.regions[static_cast<std::size_t>(state_.active_region)];}
const WorldRegionSaveData& WorldCore::current()const{return state_.regions[static_cast<std::size_t>(state_.active_region)];}
float WorldCore::player_x()const{return current().player_x;}
float WorldCore::player_z()const{return current().player_z;}
int WorldCore::wood()const{return current().wood;}
int WorldCore::stone()const{return current().stone;}
int WorldCore::collected_mask()const{return current().collected_mask;}
bool WorldCore::puzzle_started()const{return current().puzzle_started!=0;}
bool WorldCore::puzzle_solved()const{return current().puzzle_solved!=0;}
int WorldCore::puzzle_step()const{return current().puzzle_step;}
int WorldCore::discovery_mask()const{return current().discovery_mask;}
bool WorldCore::runestone_restored()const{return current().runestone_restored!=0;}
void WorldCore::move(float x,float z,float dt){
 if(!std::isfinite(x)||!std::isfinite(z))return;
 float m=std::sqrt(x*x+z*z);if(m<.001F)return;
 const auto& c=world_region_config(state_.active_region);float d=kSpeed*clamp_delta(dt);
 current().player_x=std::clamp(current().player_x+x/m*d,-c.width*.5F+kMargin,c.width*.5F-kMargin);
 current().player_z=std::clamp(current().player_z+z/m*d,-c.depth*.5F+kMargin,c.depth*.5F-kMargin);
}
WorldPoint WorldCore::target_position(int id)const{
 const auto& c=world_region_config(state_.active_region);
 for(int i=0;i<c.resource_count;++i){const auto& n=c.resources[static_cast<std::size_t>(i)];if(n.target_id==id)return n.position;}
 if(id>=c.discovery_target_start&&id<c.discovery_target_start+c.discovery_count){
  return c.discovery_positions[static_cast<std::size_t>(id-c.discovery_target_start)];
 }
 if(id==c.puzzle_target_id)return c.puzzle_position;
 if(id==c.runestone_target_id)return c.runestone_position;
 return {10000,10000};
}
bool WorldCore::near_target(int id)const{const auto p=target_position(id);float x=current().player_x-p.x,z=current().player_z-p.z;return x*x+z*z<=kRange*kRange;}
bool WorldCore::can_interact(int id)const{
 if(!near_target(id))return false;const auto& c=world_region_config(state_.active_region);const auto& p=current();
 for(int i=0;i<c.resource_count;++i)if(c.resources[static_cast<std::size_t>(i)].target_id==id)return (p.collected_mask&(1<<i))==0;
 if(id==c.puzzle_target_id)return p.puzzle_solved==0;
 if(id==c.runestone_target_id)return p.runestone_restored==0;
 for(int i=0;i<c.discovery_count;++i)if(id==c.discovery_target_start+i)return (p.discovery_mask&(1<<i))==0;
 return false;
}
int WorldCore::wood_from_mask(const WorldRegionConfig& c,int mask)const{int n=0;for(int i=0;i<c.resource_count;++i)if((mask&(1<<i))&&c.resources[static_cast<std::size_t>(i)].is_wood)++n;return n;}
int WorldCore::stone_from_mask(const WorldRegionConfig& c,int mask)const{return bits(mask)-wood_from_mask(c,mask);}
WorldInteractResult WorldCore::interact(int id){
 if(!near_target(id))return WorldInteractResult::OutOfRange;
 const auto& c=world_region_config(state_.active_region);auto& p=current();
 for(int i=0;i<c.resource_count;++i){const auto& n=c.resources[static_cast<std::size_t>(i)];if(n.target_id!=id)continue;int bit=1<<i;if(p.collected_mask&bit)return WorldInteractResult::AlreadyCollected;p.collected_mask|=bit;if(n.is_wood)++p.wood;else ++p.stone;return WorldInteractResult::Gathered;}
 if(id==c.puzzle_target_id){if(p.puzzle_solved)return WorldInteractResult::None;p.puzzle_started=1;return WorldInteractResult::PuzzleOpened;}
 if(id>=c.discovery_target_start&&id<c.discovery_target_start+c.discovery_count){int bit=1<<(id-c.discovery_target_start);if(p.discovery_mask&bit)return WorldInteractResult::AlreadyDiscovered;p.discovery_mask|=bit;return WorldInteractResult::DiscoveryFound;}
 if(id==c.runestone_target_id){
  if(p.runestone_restored)return WorldInteractResult::AlreadyRestored;
  if(!p.puzzle_solved)return WorldInteractResult::NeedsPuzzle;
  if(p.wood<c.wood_requirement||p.stone<c.stone_requirement)return WorldInteractResult::NeedsMaterials;
  if(bits(p.discovery_mask)<c.required_discoveries)return WorldInteractResult::NeedsDiscoveries;
  p.wood-=c.wood_requirement;p.stone-=c.stone_requirement;p.runestone_restored=1;if(state_.active_region==2)state_.completed=1;return WorldInteractResult::RunestoneRestored;
 }
 return WorldInteractResult::None;
}
PuzzleResult WorldCore::activate_glyph(int glyph){
 const auto& c=world_region_config(state_.active_region);auto& p=current();if(c.puzzle_type!=WorldPuzzleType::Sequence||!p.puzzle_started)return PuzzleResult::NotStarted;if(p.puzzle_solved)return PuzzleResult::Solved;
 if(glyph<0||glyph>2||glyph!=kGlyphs[static_cast<std::size_t>(p.puzzle_step)]){p.puzzle_step=0;return PuzzleResult::WrongGlyph;}
 ++p.puzzle_step;if(p.puzzle_step==3){p.puzzle_step=0;p.puzzle_solved=1;return PuzzleResult::Solved;}return PuzzleResult::Progress;
}
PuzzleResult WorldCore::set_flow_gate(int gate,int orientation){
 const auto& c=world_region_config(state_.active_region);auto& p=current();if(c.puzzle_type!=WorldPuzzleType::FlowRouting||!p.puzzle_started)return PuzzleResult::NotStarted;if(p.puzzle_solved)return PuzzleResult::Solved;if(gate<0||gate>2||orientation<0||orientation>2)return PuzzleResult::WrongGlyph;
 p.puzzle_values[static_cast<std::size_t>(gate)]=orientation;p.puzzle_aux_mask|=1<<gate;if(p.puzzle_aux_mask==kAllParts){bool match=true;for(int i=0;i<3;++i)if(p.puzzle_values[static_cast<std::size_t>(i)]!=kGates[static_cast<std::size_t>(i)])match=false;if(match){p.puzzle_solved=1;return PuzzleResult::Solved;}}return PuzzleResult::Progress;
}
PuzzleResult WorldCore::set_reflector_angle(int reflector,int degrees){
 const auto& c=world_region_config(state_.active_region);auto& p=current();if(c.puzzle_type!=WorldPuzzleType::LightAlignment||!p.puzzle_started)return PuzzleResult::NotStarted;if(p.puzzle_solved)return PuzzleResult::Solved;if(reflector<0||reflector>2||degrees<0||degrees>=360)return PuzzleResult::WrongGlyph;
 const int angle=norm(degrees),bit=1<<reflector;p.puzzle_values[static_cast<std::size_t>(reflector)]=angle;
 if(angle_diff(angle,kAngles[static_cast<std::size_t>(reflector)])<=12)p.puzzle_aux_mask|=bit;else p.puzzle_aux_mask&=~bit;
 if(p.puzzle_aux_mask==kAllParts){p.puzzle_solved=1;return PuzzleResult::Solved;}return PuzzleResult::Progress;
}
WorldTransitionResult WorldCore::transition_to_next(){
 if(state_.completed)return WorldTransitionResult::Completed;if(!current().runestone_restored)return WorldTransitionResult::Locked;if(state_.active_region==2){state_.completed=1;return WorldTransitionResult::Completed;}++state_.active_region;return WorldTransitionResult::EnteredNextRegion;
}
bool WorldCore::valid_state(const WorldSaveData& d)const{
 if(d.version!=1||d.active_region<0||d.active_region>2||!boolean(d.completed))return false;
 for(int id=0;id<3;++id){const auto& c=world_region_config(id);const auto& p=d.regions[static_cast<std::size_t>(id)];
  if(!std::isfinite(p.player_x)||!std::isfinite(p.player_z)||std::abs(p.player_x)>c.width*.5F-kMargin||std::abs(p.player_z)>c.depth*.5F-kMargin)return false;
  int rmask=(1<<c.resource_count)-1,dmask=(1<<c.discovery_count)-1;
  if(p.wood<0||p.stone<0||p.wood>c.resource_count||p.stone>c.resource_count||p.collected_mask<0||(p.collected_mask&~rmask)||p.discovery_mask<0||(p.discovery_mask&~dmask))return false;
  if(!boolean(p.puzzle_started)||!boolean(p.puzzle_solved)||!boolean(p.runestone_restored)||p.puzzle_step<0||p.puzzle_step>2||p.puzzle_aux_mask<0||(p.puzzle_aux_mask&~7))return false;
  if(p.puzzle_solved&&!p.puzzle_started)return false;
  if(p.runestone_restored&&(!p.puzzle_solved||bits(p.discovery_mask)<c.required_discoveries))return false;
  if(!p.puzzle_started&&(p.puzzle_step||p.puzzle_aux_mask||p.puzzle_values!=std::array<int,3>{-1,-1,-1}))return false;
  if(c.puzzle_type==WorldPuzzleType::Sequence){if(p.puzzle_aux_mask||p.puzzle_values!=std::array<int,3>{-1,-1,-1}||(p.puzzle_solved&&p.puzzle_step))return false;}
  else {if(p.puzzle_step)return false;for(int i=0;i<3;++i){int v=p.puzzle_values[static_cast<std::size_t>(i)];if(!(p.puzzle_aux_mask&(1<<i))){if(v!=-1)return false;}else if(c.puzzle_type==WorldPuzzleType::FlowRouting){if(v<0||v>2)return false;}else if(v<0||v>=360)return false;}if(p.puzzle_solved&&p.puzzle_aux_mask!=7)return false;}
  int expectedWood=wood_from_mask(c,p.collected_mask),expectedStone=stone_from_mask(c,p.collected_mask);
  if(p.runestone_restored){
   if(expectedWood<c.wood_requirement||expectedStone<c.stone_requirement||
      p.wood>expectedWood-c.wood_requirement||p.stone>expectedStone-c.stone_requirement)return false;
  }else if(p.wood!=expectedWood||p.stone!=expectedStone)return false;
 }
 for(int i=0;i<d.active_region;++i)if(!d.regions[static_cast<std::size_t>(i)].runestone_restored)return false;
 for(int i=d.active_region+1;i<3;++i){const auto& p=d.regions[static_cast<std::size_t>(i)];if(p.collected_mask||p.discovery_mask||p.puzzle_started||p.runestone_restored)return false;}
 bool all=d.regions[0].runestone_restored&&d.regions[1].runestone_restored&&d.regions[2].runestone_restored;
 return d.completed==0||(all&&d.active_region==2);
}
bool WorldCore::load_state(const WorldSaveData& d){if(!valid_state(d))return false;state_=d;return true;}
WorldSaveData WorldCore::save_data()const{return state_;}
}
