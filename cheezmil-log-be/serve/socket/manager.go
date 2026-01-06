package socket

import (
	"github.com/cheezmil/cheezmil-log-api/config"
	"github.com/cheezmil/cheezmil-log-api/event"
	"github.com/cheezmil/cheezmil-log-api/logger"
	"github.com/cheezmil/cheezmil-log-api/room"
	"github.com/cheezmil/cheezmil-log-api/rpc"
	"github.com/cheezmil/cheezmil-log-api/util"
)

func NewManager(config *config.Config, rpcManager *rpc.RpcManager, addressManager *rpc.AddressManager) (*room.RemoteRpcRoomManager, error) {
	localEvent := event.NewLocalEventEmitter(addressManager, rpcManager)
	localRoomManager := room.NewLocalRoomManager(localEvent, addressManager, int64(config.GetMaxRoomNumber()))
	localRoomManager.Start()
	_, err := event.NewRpcEventEmitter(localEvent, rpcManager)
	if err != nil {
		return nil, err
	}

	_, err = room.NewLocalRpcRoomManager(localRoomManager, rpcManager)
	if err != nil {
		return nil, err
	}

	manager := room.NewRemoteRpcRoomManager(addressManager, rpcManager, localEvent, localRoomManager)
	manager.Start()
	logger.Log().Infof("start rpc server %s successful", addressManager.GetSelfMachineID())
	logger.Log().Infof("local ip %s:%s", util.GetLocalIP(), config.Port)
	return manager, nil
}
